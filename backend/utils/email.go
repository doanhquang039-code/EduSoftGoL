package utils

import (
	"bytes"
	"fmt"
	"net/smtp"
	"os"
	"text/template"
)

// EmailTemplate defines the structure for sending HTML emails
type EmailTemplate struct {
	Subject string
	Title   string
	Message string
	Name    string
}

// SendEmail sends an HTML email via SMTP
func SendEmail(to []string, data EmailTemplate) error {
	smtpHost := os.Getenv("SMTP_HOST")
	smtpPort := os.Getenv("SMTP_PORT")
	smtpUser := os.Getenv("SMTP_USERNAME")
	smtpPass := os.Getenv("SMTP_PASSWORD")
	senderName := os.Getenv("SMTP_SENDER_NAME")

	if smtpHost == "" || smtpUser == "" {
		return fmt.Errorf("SMTP configuration is missing in .env")
	}

	// Authentication
	auth := smtp.PlainAuth("", smtpUser, smtpPass, smtpHost)

	// HTML Email Template
	htmlTpl := `
	<!DOCTYPE html>
	<html>
	<head>
		<style>
			body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; margin: 0; padding: 20px; }
			.container { background-color: #ffffff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); max-width: 600px; margin: 0 auto; }
			h2 { color: #4f46e5; text-align: center; }
			p { color: #333333; line-height: 1.6; font-size: 16px; }
			.footer { margin-top: 30px; font-size: 12px; color: #888888; text-align: center; border-top: 1px solid #eeeeee; padding-top: 15px; }
		</style>
	</head>
	<body>
		<div class="container">
			<h2>{{.Title}}</h2>
			<p>Xin chào <strong>{{.Name}}</strong>,</p>
			<p>{{.Message}}</p>
			<br/>
			<p>Trân trọng,<br/>Đội ngũ EduSoft</p>
			<div class="footer">
				Đây là email tự động từ hệ thống EduSoft. Vui lòng không trả lời.
			</div>
		</div>
	</body>
	</html>
	`

	t, err := template.New("email").Parse(htmlTpl)
	if err != nil {
		return err
	}

	var body bytes.Buffer
	mimeHeaders := "MIME-version: 1.0;\nContent-Type: text/html; charset=\"UTF-8\";\n\n"
	body.Write([]byte(fmt.Sprintf("From: %s <%s>\r\nSubject: %s\r\n%s\r\n", senderName, smtpUser, data.Subject, mimeHeaders)))

	err = t.Execute(&body, data)
	if err != nil {
		return err
	}

	address := fmt.Sprintf("%s:%s", smtpHost, smtpPort)
	err = smtp.SendMail(address, auth, smtpUser, to, body.Bytes())
	if err != nil {
		return err
	}

	return nil
}
