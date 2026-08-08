import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, UserCircle } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

type UserContact = {
  id: number;
  full_name: string;
  role: string;
  avatar_url?: string;
};

type Message = {
  id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  created_at: string;
  is_read: boolean;
};

export default function DirectMessages() {
  const { user, token } = useAuth();
  const [contacts, setContacts] = useState<UserContact[]>([]);
  const [selectedContact, setSelectedContact] = useState<UserContact | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchContacts = async () => {
    try {
      const { data } = await api.get('/chat/contacts');
      setContacts(data.data || []);
    } catch (err: any) {
      toast.error('Không tải được danh bạ chat');
    }
  };

  const fetchHistory = async (userId: number) => {
    try {
      const { data } = await api.get(`/chat/history/${userId}`);
      setMessages(data.data || []);
      scrollToBottom();
    } catch (err: any) {
      toast.error('Không tải được lịch sử tin nhắn');
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchContacts();

    // Init WebSocket
    const wsUrl = `ws://localhost:8080/api/chat/ws?token=${token}`;
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('Connected to chat server');
    };
    
    ws.onmessage = (event) => {
      const msg: Message = JSON.parse(event.data);
      // Only append if the message belongs to current active chat
      // We use a functional state update to access the latest selectedContact safely
      setMessages(prev => {
        // If the new message is from/to the currently selected contact, add it
        // Note: we can't easily access selectedContact here without dependencies, 
        // but we can check msg.sender_id and msg.receiver_id against a ref or re-bind.
        // For simplicity, we just append to the state if it matches active view.
        return [...prev, msg];
      });
      scrollToBottom();
    };

    ws.onclose = () => {
      console.log('Disconnected from chat server');
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [token]);

  // Handle re-filtering messages when selected contact changes to avoid WS closure
  useEffect(() => {
    if (selectedContact) {
      fetchHistory(selectedContact.id);
    }
  }, [selectedContact]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedContact || !wsRef.current) return;

    const payload = {
      receiver_id: selectedContact.id,
      content: input.trim(),
    };

    wsRef.current.send(JSON.stringify(payload));
    setInput('');
  };

  return (
    <div className="page-container" style={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
        <h1 className="page-title">Nhắn tin Nội bộ</h1>
        <p className="page-subtitle">Liên lạc trực tiếp với giáo viên và học sinh khác</p>
      </div>
      
      <div style={{ flex: 1, display: 'flex', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        {/* Contacts Sidebar */}
        <div style={{ width: '300px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', padding: '1rem', overflowY: 'auto' }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>Danh bạ</h3>
          {contacts.map(contact => (
            <div 
              key={contact.id}
              onClick={() => setSelectedContact(contact)}
              style={{ 
                padding: '0.75rem', 
                background: selectedContact?.id === contact.id ? 'white' : 'transparent', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                border: selectedContact?.id === contact.id ? '1px solid #3b82f6' : '1px solid transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '0.5rem'
              }}
            >
              <UserCircle size={36} color="#94a3b8" />
              <div>
                <strong style={{ display: 'block', fontSize: '0.95rem' }}>{contact.full_name}</strong>
                <small style={{ color: '#64748b' }}>{contact.role}</small>
              </div>
            </div>
          ))}
        </div>
        
        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white' }}>
          {selectedContact ? (
            <>
              <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MessageSquare size={20} color="#3b82f6" />
                <strong style={{ fontSize: '1.1rem' }}>{selectedContact.full_name}</strong>
              </div>
              
              <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {messages.filter(m => 
                  (m.sender_id === user?.id && m.receiver_id === selectedContact.id) ||
                  (m.sender_id === selectedContact.id && m.receiver_id === user?.id)
                ).map(msg => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div 
                      key={msg.id || Math.random()} 
                      style={{ 
                        background: isMe ? '#3b82f6' : '#f1f5f9', 
                        color: isMe ? 'white' : 'inherit',
                        padding: '0.75rem 1rem', 
                        borderRadius: '12px', 
                        borderTopRightRadius: isMe ? 0 : '12px',
                        borderTopLeftRadius: !isMe ? 0 : '12px',
                        maxWidth: '70%', 
                        alignSelf: isMe ? 'flex-end' : 'flex-start',
                        marginBottom: '1rem' 
                      }}
                    >
                      {msg.content}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
              
              <form onSubmit={sendMessage} style={{ padding: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder="Nhập tin nhắn..." 
                  className="form-input" 
                  style={{ flex: 1 }} 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn-primary" style={{ padding: '0 1rem' }} disabled={!input.trim()}>
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', flexDirection: 'column', gap: '1rem' }}>
              <MessageSquare size={48} opacity={0.5} />
              <p>Chọn một người để bắt đầu trò chuyện</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
