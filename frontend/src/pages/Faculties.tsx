import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/axios';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';

type Faculty = {
  id: number;
  school_id: number;
  name: string;
  description: string;
};

const DEFAULT_SCHOOL_ID = 1;

export default function Faculties() {
  const { hasPermission } = useAuth();
  const [items, setItems] = useState<Faculty[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const canWrite = hasPermission('faculties:write');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/faculties/', { params: { school_id: DEFAULT_SCHOOL_ID } });
      setItems(data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Không tải được danh sách khoa');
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
      await api.post('/faculties/', {
        school_id: DEFAULT_SCHOOL_ID,
        name,
        description,
      });
      setName('');
      setDescription('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Tạo khoa thất bại');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Xóa khoa/tổ này?')) return;
    try {
      await api.delete(`/faculties/${id}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Xóa thất bại');
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Khoa / Tổ chuyên môn</h1>
          <p>Phù hợp đại học (khoa) và phổ thông (tổ bộ môn).</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <Can permission="faculties:write">
        <form className="panel form-grid" onSubmit={onCreate}>
          <div className="input-group">
            <label>Tên khoa / tổ</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="input-group">
            <label>Mô tả</label>
            <input className="input-field" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button type="submit" className="auth-button form-submit">Thêm</button>
        </form>
      </Can>

      <div className="panel">
        {loading ? (
          <p className="muted">Đang tải...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tên</th>
                <th>Mô tả</th>
                {canWrite && <th></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.name}</td>
                  <td>{item.description || '—'}</td>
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
