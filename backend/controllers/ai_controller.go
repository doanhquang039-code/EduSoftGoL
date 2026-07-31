package controllers

import (
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

type ChatRequest struct {
	Message string `json:"message"`
}

// ChatAI handles AI chatbot requests (mocked)
func ChatAI(c *gin.Context) {
	var req ChatRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	msg := strings.ToLower(req.Message)
	var response string

	// Simple keyword-based mock AI logic
	if strings.Contains(msg, "chào") || strings.Contains(msg, "hello") {
		response = "Chào bạn! Mình là EduAI, trợ lý học tập trực tuyến của hệ thống EduSoft. Mình có thể giúp gì cho bạn hôm nay?"
	} else if strings.Contains(msg, "điểm") || strings.Contains(msg, "score") {
		response = "Để xem điểm, bạn hãy truy cập vào mục 'Kết quả học tập' ở Menu bên trái nhé. Hệ thống sẽ hiển thị chi tiết các bài kiểm tra và điểm trung bình của bạn."
	} else if strings.Contains(msg, "toán") || strings.Contains(msg, "math") {
		response = "Toán học rất thú vị! Công thức tính diện tích hình tròn là S = π * R^2. Bạn đang học phần Đại số hay Hình học vậy?"
	} else if strings.Contains(msg, "xin cảm ơn") || strings.Contains(msg, "thank") {
		response = "Không có gì! Luôn sẵn sàng hỗ trợ bạn. Chúc bạn học tốt! 🚀"
	} else {
		response = "Cảm ơn câu hỏi của bạn! Do mình đang ở phiên bản Demo nên chưa thể kết nối tới cơ sở dữ liệu tri thức đầy đủ. Nhưng mình hiểu bạn đang hỏi về: \"" + req.Message + "\". Bạn hãy thử hỏi những câu đơn giản hơn nhé!"
	}

	// Simulate AI processing delay
	time.Sleep(1 * time.Second)

	c.JSON(http.StatusOK, gin.H{"reply": response})
}
