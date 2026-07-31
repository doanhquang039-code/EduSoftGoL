import { MessageSquare, Send } from 'lucide-react';

export default function DirectMessages() {
  return (
    <div className="page-container" style={{ height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header" style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #e2e8f0' }}>
        <h1 className="page-title">Nhắn tin Nội bộ</h1>
        <p className="page-subtitle">Liên lạc trực tiếp với giáo viên và học sinh khác</p>
      </div>
      
      <div style={{ flex: 1, display: 'flex', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <div style={{ width: '300px', background: '#f8fafc', borderRight: '1px solid #e2e8f0', padding: '1rem' }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>Đoạn chat gần đây</h3>
          <div style={{ padding: '0.75rem', background: 'white', borderRadius: '8px', cursor: 'pointer', border: '1px solid #3b82f6' }}>
            <strong style={{ display: 'block' }}>GV. Nguyễn Văn A</strong>
            <small style={{ color: '#64748b' }}>Thầy ơi cho em hỏi bài tập...</small>
          </div>
          <div style={{ padding: '0.75rem', marginTop: '0.5rem', cursor: 'pointer' }}>
            <strong style={{ display: 'block' }}>Nguyễn Thị B (Lớp trưởng)</strong>
            <small style={{ color: '#64748b' }}>Mai nhớ mang áo đoàn nha.</small>
          </div>
        </div>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} color="#3b82f6" />
            <strong style={{ fontSize: '1.1rem' }}>GV. Nguyễn Văn A</strong>
          </div>
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
            <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Hôm qua, 15:30
            </div>
            <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '12px', borderTopLeftRadius: 0, maxWidth: '60%', marginBottom: '1rem' }}>
              Chào em, em cần hỗ trợ gì về môn Toán?
            </div>
            <div style={{ background: '#3b82f6', color: 'white', padding: '1rem', borderRadius: '12px', borderTopRightRadius: 0, maxWidth: '60%', marginLeft: 'auto' }}>
              Thầy ơi cho em hỏi bài tập phần Tích phân ạ...
            </div>
          </div>
          <div style={{ padding: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.5rem' }}>
            <input type="text" placeholder="Nhập tin nhắn..." className="form-input" style={{ flex: 1 }} />
            <button className="btn-primary" style={{ padding: '0 1rem' }}>
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
