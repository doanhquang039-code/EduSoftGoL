import { useState } from 'react';
import { FileSpreadsheet, UploadCloud, Download, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function ImportExport() {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/admin/import/students', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(`Import thành công! Đã tạo ${res.data.success_count} tài khoản học sinh.`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Lỗi khi import file. Vui lòng kiểm tra lại định dạng.');
    } finally {
      setImporting(false);
      // Reset input
      e.target.value = '';
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/admin/export/students', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Đã tải xuống file students.xlsx');
    } catch (err: any) {
      toast.error('Lỗi khi xuất dữ liệu.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Import / Export Dữ liệu</h1>
        <p className="page-subtitle">Nhập xuất danh sách tài khoản học sinh (Excel .xlsx)</p>
      </div>

      <div style={{ display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 1, background: 'white', padding: '2rem', borderRadius: '12px', border: '1px dashed #94a3b8', textAlign: 'center' }}>
          {importing ? (
            <Loader2 size={48} color="#3b82f6" className="animate-spin" style={{ margin: '0 auto 1rem auto' }} />
          ) : (
            <UploadCloud size={48} color="#3b82f6" style={{ margin: '0 auto 1rem auto' }} />
          )}
          <h3>Import Học Sinh (Từ Excel)</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Tải lên file .xlsx để tạo tài khoản học sinh hàng loạt.</p>
          <input 
            type="file" 
            id="file-upload" 
            accept=".xlsx"
            style={{ display: 'none' }} 
            onChange={handleImport}
            disabled={importing}
          />
          <label htmlFor="file-upload" className="btn-primary" style={{ cursor: importing ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', opacity: importing ? 0.7 : 1 }}>
            {importing ? 'Đang Import...' : 'Chọn File Excel'}
          </label>
        </div>

        <div style={{ flex: 1, background: '#f8fafc', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
          {exporting ? (
            <Loader2 size={48} color="#10b981" className="animate-spin" style={{ margin: '0 auto 1rem auto' }} />
          ) : (
            <FileSpreadsheet size={48} color="#10b981" style={{ margin: '0 auto 1rem auto' }} />
          )}
          <h3>Export Danh Sách Học Sinh</h3>
          <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>Trích xuất toàn bộ dữ liệu học sinh ra file Excel.</p>
          <button 
            className="btn-secondary" 
            onClick={handleExport}
            disabled={exporting}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', opacity: exporting ? 0.7 : 1 }}
          >
            <Download size={18} /> {exporting ? 'Đang xuất...' : 'Tải File Xuống'}
          </button>
        </div>
      </div>
    </div>
  );
}
