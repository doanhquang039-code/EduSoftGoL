import { useEffect, useState, type FormEvent } from 'react';
import api from '../api/axios';
import { useAuth } from '../auth/AuthContext';
import Can from '../auth/Can';

type ClassRoom = {
  id: number;
  school_id: number;
  academic_year_id: number;
  name: string;
  max_students: number;
};

type AcademicYear = {
  id: number;
  start_year: number;
  end_year: number;
};

const DEFAULT_SCHOOL_ID = 1;

export default function Classes() {
  const { hasPermission } = useAuth();
  const [items, setItems] = useState<ClassRoom[]>([]);
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [maxStudents, setMaxStudents] = useState(40);
  const [academicYearId, setAcademicYearId] = useState<number>(0);
  const canWrite = hasPermission('classes:write');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [classesRes, yearsRes] = await Promise.all([
        api.get('/classes/', { params: { school_id: DEFAULT_SCHOOL_ID } }),
        api.get('/classes/academic-years', { params: { school_id: DEFAULT_SCHOOL_ID } }),
      ]);
      setItems(classesRes.data.data || []);
      const ys: AcademicYear[] = yearsRes.data.data || [];
      setYears(ys);
      if (ys.length && !academicYearId) setAcademicYearId(ys[0].id);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Không tải được danh sách lớp');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/classes/', {
        school_id: DEFAULT_SCHOOL_ID,
        academic_year_id: academicYearId,
        name,
        max_students: maxStudents,
      });
      setName('');
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Tạo lớp thất bại');
    }
  };

  const onDelete = async (id: number) => {
    if (!confirm('Xóa lớp này?')) return;
    try {
      await api.delete(`/classes/${id}`);
      await load();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Xóa thất bại');
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Lớp học</h1>
          <p>Quản lý lớp từ tiểu học đến đại học.</p>
        </div>
      </header>

      {error && <div className="error-message">{error}</div>}

      <Can permission="classes:write">
        <form className="panel form-grid" onSubmit={onCreate}>
          <div className="input-group">
            <label>Tên lớp</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required placeholder="12A1 / CNTT-K20" />
          </div>
          <div className="input-group">
            <label>Năm học</label>
            <select className="input-field" value={academicYearId} onChange={(e) => setAcademicYearId(Number(e.target.value))} required>
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.start_year}–{y.end_year}
                </option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label>Sĩ số tối đa</label>
            <input
              className="input-field"
              type="number"
              min={1}
              value={maxStudents}
              onChange={(e) => setMaxStudents(Number(e.target.value))}
            />
          </div>
          <button type="submit" className="auth-button form-submit">Thêm lớp</button>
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
                <th>Tên lớp</th>
                <th>Năm học ID</th>
                <th>Sĩ số max</th>
                {canWrite && <th></th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.name}</td>
                  <td>{item.academic_year_id}</td>
                  <td>{item.max_students}</td>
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
