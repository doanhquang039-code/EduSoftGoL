package controllers

import (
	"context"
	"log"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/google/generative-ai-go/genai"
	"google.golang.org/api/option"
)

type AIChatRequest struct {
	Message string `json:"message" binding:"required"`
}

// ChatAI handles AI chatbot requests using Google Gemini API
func ChatAI(c *gin.Context) {
	var req AIChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request format"})
		return
	}

	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		log.Println("GEMINI_API_KEY is not set. Using fallback response.")
		c.JSON(http.StatusOK, gin.H{
			"reply": "Hệ thống AI hiện chưa được cấu hình API Key. Vui lòng liên hệ Admin để cấu hình `GEMINI_API_KEY` trong biến môi trường (Backend).",
		})
		return
	}

	ctx := context.Background()
	client, err := genai.NewClient(ctx, option.WithAPIKey(apiKey))
	if err != nil {
		log.Printf("Failed to create GenAI client: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to connect to AI service"})
		return
	}
	defer client.Close()

	model := client.GenerativeModel("gemini-1.5-flash")
	model.SystemInstruction = &genai.Content{
		Parts: []genai.Part{
			genai.Text("Bạn là một trợ lý ảo tên là EduAI, được phát triển để hỗ trợ học sinh, sinh viên và giáo viên trong hệ thống phần mềm giáo dục EduSoft. Bạn hãy trả lời thân thiện, súc tích và chính xác bằng tiếng Việt. Hãy dùng định dạng Markdown để câu trả lời dễ đọc hơn."),
		},
	}

	resp, err := model.GenerateContent(ctx, genai.Text(req.Message))
	if err != nil {
		log.Printf("Failed to generate content: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "AI failed to respond"})
		return
	}

	var replyText string
	if len(resp.Candidates) > 0 && len(resp.Candidates[0].Content.Parts) > 0 {
		if txt, ok := resp.Candidates[0].Content.Parts[0].(genai.Text); ok {
			replyText = string(txt)
		}
	}

	if replyText == "" {
		replyText = "Xin lỗi, tôi không thể trả lời câu hỏi này lúc này."
	}

	c.JSON(http.StatusOK, gin.H{
		"reply": replyText,
	})
}
