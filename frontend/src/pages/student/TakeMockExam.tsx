import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { Clock, CheckCircle, ArrowLeft } from 'lucide-react';

export default function TakeMockExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  
  const [exam, setExam] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:8080/api/student/mock-exams/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      setExam(res.data.exam);
      setQuestions(res.data.questions);
      setTimeLeft(res.data.exam.duration_minutes * 60);
    })
    .catch(err => setError(err.response?.data?.error || 'Lỗi tải đề thi'));
  }, [id, token]);

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    const timerId = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, submitted]);

  const handleSelect = (qId: number, option: string) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: option }));
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post(`http://localhost:8080/api/student/mock-exams/submit`, {
        exam_id: id,
        answers: answers
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Lỗi nộp bài');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (error) return <div className="page-container"><div style={{color:'red'}}>{error}</div></div>;
  if (!exam) return <div className="page-container">Đang tải đề thi...</div>;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn-secondary" onClick={() => navigate('/mock-exams')} style={{ padding: '0.5rem' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">{exam.title}</h1>
            <p className="page-subtitle">Môn: {exam.subject_id} | {exam.total_questions} câu</p>
          </div>
        </div>
        {!submitted ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: timeLeft < 300 ? '#ef4444' : '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={20} /> {formatTime(timeLeft)}
            </div>
            <button className="btn-primary" onClick={handleSubmit}>Nộp Bài</button>
          </div>
        ) : (
          <div className="status-badge status-active" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            <CheckCircle size={18} style={{ marginRight: 8 }} /> Đã nộp bài
          </div>
        )}
      </div>

      {submitted && result && (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '2rem', borderRadius: '12px', textAlign: 'center', margin: '2rem 0' }}>
          <h2 style={{ color: '#166534', margin: '0 0 1rem 0' }}>{result.message}</h2>
          <div style={{ fontSize: '3rem', fontWeight: '900', color: '#15803d' }}>
            {result.score} <span style={{ fontSize: '1.5rem', color: '#166534' }}>/ {result.total}</span>
          </div>
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {questions.map((q, idx) => (
          <div key={q.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 4px -1px rgb(0 0 0 / 0.1)' }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>
              Câu {idx + 1}: {q.text}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {q.options.map((opt: string) => (
                <label 
                  key={opt} 
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', 
                    border: '1px solid #e2e8f0', borderRadius: '8px', cursor: submitted ? 'default' : 'pointer',
                    background: answers[q.id] === opt ? '#eff6ff' : 'transparent',
                    borderColor: answers[q.id] === opt ? '#3b82f6' : '#e2e8f0'
                  }}
                >
                  <input 
                    type="radio" 
                    name={`q-${q.id}`} 
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => handleSelect(q.id, opt)}
                    disabled={submitted}
                    style={{ cursor: submitted ? 'default' : 'pointer' }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
