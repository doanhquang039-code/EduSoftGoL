import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../auth/AuthContext';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatMessage {
  id: number;
  sender: 'ai' | 'user';
  text: string;
}

export default function EduAI() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, sender: 'ai', text: 'Chào bạn! Mình là EduAI, trợ lý học tập trực tuyến. Mình có thể giúp gì cho bạn hôm nay?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8080/api/ai/chat', { message: userMsg }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: res.data.reply }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: 'Xin lỗi, hiện tại EduAI đang bảo trì hệ thống. Vui lòng thử lại sau!' }]);
    }
    setLoading(false);
  };

  return (
    <div className="page-container" style={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ background: '#3b82f6', padding: '0.75rem', borderRadius: '12px' }}>
          <Sparkles size={28} color="white" />
        </div>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>EduAI Assistant</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Trợ lý AI thông minh hỗ trợ học tập</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '1rem' }}>
        {messages.map(m => (
          <div key={m.id} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexDirection: m.sender === 'user' ? 'row-reverse' : 'row' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: m.sender === 'user' ? '#f1f5f9' : '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {m.sender === 'user' ? <User size={20} color="#475569" /> : <Bot size={20} color="#3b82f6" />}
            </div>
            <div className="markdown-body" style={{ maxWidth: '70%', background: m.sender === 'user' ? '#3b82f6' : 'white', color: m.sender === 'user' ? 'white' : '#1e293b', padding: '1rem 1.25rem', borderRadius: '16px', borderTopRightRadius: m.sender === 'user' ? 0 : '16px', borderTopLeftRadius: m.sender === 'ai' ? 0 : '16px', boxShadow: '0 2px 4px rgb(0 0 0 / 0.05)', border: m.sender === 'ai' ? '1px solid #e2e8f0' : 'none', lineHeight: '1.6' }}>
              {m.sender === 'ai' ? <ReactMarkdown>{m.text}</ReactMarkdown> : m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={20} color="#3b82f6" />
            </div>
            <div style={{ background: 'white', color: '#64748b', padding: '1rem 1.25rem', borderRadius: '16px', borderTopLeftRadius: 0, border: '1px solid #e2e8f0' }}>
              Đang phân tích suy nghĩ...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '1rem', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', gap: '1rem', boxShadow: '0 -4px 6px -1px rgb(0 0 0 / 0.02)' }}>
        <form onSubmit={handleSend} style={{ display: 'flex', flex: 1, gap: '1rem' }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Hỏi EduAI bất cứ điều gì..."
            style={{ flex: 1, padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none' }}
          />
          <button type="submit" disabled={!input.trim() || loading} style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: '12px', padding: '0 1.5rem', cursor: input.trim() && !loading ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: input.trim() && !loading ? 1 : 0.7 }}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
