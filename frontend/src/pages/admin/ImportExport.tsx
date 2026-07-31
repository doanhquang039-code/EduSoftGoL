import { FileSpreadsheet, UploadCloud, Download } from 'lucide-react';

export default function ImportExport() {
  return (
    <div className="page-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Import / Export Dữ liệu</h1>
        <p className="page-subtitle">Nhập xuất dữ liệu hàng loạt bằng Excel (CSV/XLSX)</p>
      </div>

      <div style={{ display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 1, background: 'white', padding: '2rem', borderRadius: '12px', border: '1px dashed #94a3b8', textAlign: 'center' }}>
          <UploadCloud size={48} color="#3b82f6" style={{ margin: '0 auto 1rem auto' }} />
          <h3>Import Học Sinh (Từ Excel)</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Tải lên file .xlsx để tạo tài khoản học sinh hàng loạt.</p>
          <input type="file" id="file-upload" style={{ display: 'none' }} />
          <label htmlFor="file-upload" className="btn-primary" style={{ cursor: 'pointer', display: 'inline-block' }}>
            Chọn File Excel
          </label>
        </div>

        <div style={{ flex: 1, background: '#f8fafc', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
          <FileSpreadsheet size={48} color="#10b981" style={{ margin: '0 auto 1rem auto' }} />
          <h3>Export Bảng Điểm</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Trích xuất toàn bộ bảng điểm ra file Excel để lưu trữ.</p>
          <button className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Tải File Xuống
          </button>
        </div>
      </div>
    </div>
  );
}
