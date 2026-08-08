package services

import (
	"EduSoft/database"
	"EduSoft/models"
	"encoding/json"
	"log"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

type Client struct {
	Hub    *ChatHub
	Conn   *websocket.Conn
	Send   chan []byte
	UserID int
}

type ChatHub struct {
	Clients    map[int]*Client
	Broadcast  chan []byte
	Register   chan *Client
	Unregister chan *Client
	mu         sync.Mutex
}

var Hub *ChatHub

func InitChatHub() {
	Hub = &ChatHub{
		Broadcast:  make(chan []byte),
		Register:   make(chan *Client),
		Unregister: make(chan *Client),
		Clients:    make(map[int]*Client),
	}
	go Hub.Run()
}

func (h *ChatHub) Run() {
	for {
		select {
		case client := <-h.Register:
			h.mu.Lock()
			h.Clients[client.UserID] = client
			h.mu.Unlock()
			log.Printf("User %d connected to chat", client.UserID)
		case client := <-h.Unregister:
			h.mu.Lock()
			if _, ok := h.Clients[client.UserID]; ok {
				delete(h.Clients, client.UserID)
				close(client.Send)
				log.Printf("User %d disconnected from chat", client.UserID)
			}
			h.mu.Unlock()
		case message := <-h.Broadcast:
			// For simplicity, broadcast to all or target specific user
			// We will parse the message to find the receiver
			var msg models.Message
			if err := json.Unmarshal(message, &msg); err == nil {
				// Save message to database
				msg.CreatedAt = time.Now()
				database.DB.Create(&msg)

				// Send to receiver if online
				h.mu.Lock()
				if receiverClient, ok := h.Clients[msg.ReceiverID]; ok {
					select {
					case receiverClient.Send <- message:
					default:
						close(receiverClient.Send)
						delete(h.Clients, receiverClient.UserID)
					}
				}
				// Also send back to sender so their UI updates if multiple devices
				if senderClient, ok := h.Clients[msg.SenderID]; ok {
					select {
					case senderClient.Send <- message:
					default:
						close(senderClient.Send)
						delete(h.Clients, senderClient.UserID)
					}
				}
				h.mu.Unlock()
			}
		}
	}
}

func (c *Client) ReadPump() {
	defer func() {
		c.Hub.Unregister <- c
		c.Conn.Close()
	}()
	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("error: %v", err)
			}
			break
		}
		// Assuming the message is JSON matching models.Message
		var msg models.Message
		if err := json.Unmarshal(message, &msg); err == nil {
			msg.SenderID = c.UserID
			// Re-marshal to include SenderID securely
			if bytes, err := json.Marshal(msg); err == nil {
				c.Hub.Broadcast <- bytes
			}
		}
	}
}

func (c *Client) WritePump() {
	ticker := time.NewTicker(54 * time.Second)
	defer func() {
		ticker.Stop()
		c.Conn.Close()
	}()
	for {
		select {
		case message, ok := <-c.Send:
			if !ok {
				c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			c.Conn.WriteMessage(websocket.TextMessage, message)
		case <-ticker.C:
			c.Conn.WriteMessage(websocket.PingMessage, nil)
		}
	}
}
