import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';
import toast from 'react-hot-toast';

type MockExam = {
  id: number;
  title: string;
  code: string;
  education_level: string;
  duration_minutes: number;
  total_questions: number;
  max_score: number;
  status: string;
  exam_date?: string | null;
};

const DEFAULT_SCHOOL_ID = 1;
const LEVELS = ['Primary', 'Secondary', 'HighSchool', 'University'];

export default function MockExams() {
  const { hasPermission, role } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<MockExam[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [level, setLevel] = useState('HighSchool');
  const [duration, setDuration] = useState(90);
  const [questions, setQuestions] = useState(50);
  const canWrite = hasPermission('mock_exams:write');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/mock-exams/', { params: { school_id: DEFAULT_SCHOOL_ID } });
      setItems(data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Không tải được đề thi thử');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/mock-exams/', {
        school_id: DEFAULT_SCHOOL_ID,
        title,
        code,
        education_level: level,
        duration_minutes: duration,
        total_questions: questions,
        max_score: 10,
        status: 'Draft',
      });
      setTitle('');
      setCode('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Tạo đề thi thử thất bại');
    }
  };

  const publish = async (id: number) => {
    try {
      await api.put(`/mock-exams/${id}`, { status: 'Published' });
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Cập nhật thất bại');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Xóa đề thi thử này?')) return;
    try {
      await api.delete(`/mock-exams/${id}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Xóa thất bại');
    }
  };

  const autoSeat = async (id: number) => {
    try {
      await api.post('/exams/auto-seat', { mock_exam_id: id });
      toast.success('Tự động xếp phòng thi thành công!');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to auto seat');
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Đề thi thử</h1>
          <p>Đề thi thử cho tiểu học, THCS, THPT và đại học.</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <Can permission="mock_exams:write">
        <form className="panel form-grid" onSubmit={onCreate}>
          <div className="input-group">
            <label>Tiêu đề</label>
            <input className="input-field" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Mã đề</label>
            <input className="input-field" value={code} onChange={(e) => setCode(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Cấp học</label>
            <select className="input-field" value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Thời gian (phút)</label>
            <input className="input-field" type="number" min={15} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <label>Số câu</label>
            <input className="input-field" type="number" min={1} value={questions} onChange={(e) => setQuestions(Number(e.target.value))} />
          </div>
          <button type="submit" className="auth-button form-submit">Tạo đề</button>
        </form>
      </Can>

      <div className="panel">
        {loading ? (
          <p className="muted">Đang tải...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tiêu đề</th>
                <th>Cấp</th>
                <th>Thời gian</th>
                <th>Câu</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.code}</td>
                  <td>{item.title}</td>
                  <td>{item.education_level}</td>
                  <td>{item.duration_minutes}’</td>
                  <td>{item.total_questions}</td>
                  <td><span className={`badge ${item.status === 'Published' ? 'ok' : ''}`}>{item.status}</span></td>
                  <td className="row-actions">
                    {canWrite && (
                      <>
                        {item.status !== 'Published' && (
                          <button type="button" className="link-btn" onClick={() => publish(item.id)}>
                            Publish
                          </button>
                        )}
                        <button type="button" className="link-btn danger" onClick={() => onDelete(item.id)}>
                          Xóa
                        </button>
                      </>
                    )}
                    {role === 'ExamOfficer' && (
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', marginLeft: '0.5rem' }}
                        onClick={() => autoSeat(item.id)}
                      >
                        Xếp Phòng
                      </button>
                    )}
                    {(role === 'Student' || role === 'Parent') && item.status === 'Published' && (
                      <button 
                        className="auth-button" 
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                        onClick={() => navigate(`/take-mock-exam/${item.id}`)}
                      >
                        Thi Ngay
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
