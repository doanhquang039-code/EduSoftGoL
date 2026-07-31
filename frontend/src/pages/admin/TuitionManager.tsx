import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';
import { CreditCard, Plus, Download } from 'lucide-react';

export default function TuitionManager() {
  const [tuitions, setTuitions] = useState<any[]>([]);
  const { token } = useAuth();
  
  // Note: For a real app, you would have a GET /api/finance/tuitions for Admin
  // For this prototype, we'll just mock the view of all tuitions.
  
  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Quản lý Tài chính</h1>
          <p className="page-subtitle">Quản lý Học phí và Công nợ toàn trường</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Xuất Báo Cáo
          </button>
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> Lập Hóa Đơn Mới
          </button>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Học sinh</th>
              <th>Khoản thu</th>
              <th>Số tiền</th>
              <th>Hạn chót</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                <CreditCard size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                <p>Khu vực dành cho Kế toán / Admin đang được xây dựng (Under Construction)</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
