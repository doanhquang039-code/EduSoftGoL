import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/axios';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';

type ExamRoom = {
  id: number;
  school_id: number;
  name: string;
  code: string;
  capacity: number;
  building_name: string;
  floor_label: string;
  status: string;
};

const DEFAULT_SCHOOL_ID = 1;

export default function ExamRooms() {
  const { hasPermission } = useAuth();
  const [items, setItems] = useState<ExamRoom[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [capacity, setCapacity] = useState(40);
  const [building, setBuilding] = useState('');
  const canWrite = hasPermission('exam_rooms:write');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/exam-rooms/', { params: { school_id: DEFAULT_SCHOOL_ID } });
      setItems(data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Không tải được phòng thi');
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
      await api.post('/exam-rooms/', {
        school_id: DEFAULT_SCHOOL_ID,
        name,
        code,
        capacity,
        building_name: building,
        status: 'Available',
      });
      setName('');
      setCode('');
      setBuilding('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Tạo phòng thi thất bại');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Xóa phòng thi này?')) return;
    try {
      await api.delete(`/exam-rooms/${id}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Xóa thất bại');
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Phòng thi</h1>
          <p>Quản lý phòng tổ chức thi / thi thử.</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <Can permission="exam_rooms:write">
        <form className="panel form-grid" onSubmit={onCreate}>
          <div className="input-group">
            <label>Tên phòng</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Mã</label>
            <input className="input-field" value={code} onChange={(e) => setCode(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Sức chứa</label>
            <input className="input-field" type="number" min={1} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
          </div>
          <div className="input-group">
            <label>Tòa nhà</label>
            <input className="input-field" value={building} onChange={(e) => setBuilding(e.target.value)} />
          </div>
          <button type="submit" className="auth-button form-submit">Thêm phòng</button>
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
                <th>Tên</th>
                <th>Sức chứa</th>
                <th>Tòa</th>
                <th>Trạng thái</th>
                {canWrite && <th></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.code}</td>
                  <td>{item.name}</td>
                  <td>{item.capacity}</td>
                  <td>{item.building_name || '—'}</td>
                  <td><span className="badge">{item.status}</span></td>
                  {canWrite && (
                    <td>
                      <button type="button" className="link-btn danger" onClick={() => onDelete(item.id)}>
                        Xóa
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
