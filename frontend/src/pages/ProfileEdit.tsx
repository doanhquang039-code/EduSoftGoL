import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import axios from 'axios';
import { User, Lock, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfileEdit() {
  const { user, token, role } = useAuth();
  const [tab, setTab] = useState<'profile' | 'password'>('profile');

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [avatarURL, setAvatarURL] = useState('');

  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put('http://localhost:8080/api/users/me',
        { full_name: fullName, phone, gender, avatar_url: avatarURL },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Cập nhật hồ sơ thành công!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Lỗi cập nhật');
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) { toast.error('Mật khẩu mới không khớp'); return; }
    try {
      await axios.post('http://localhost:8080/api/auth/change-password',
        { old_password: oldPwd, new_password: newPwd },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Đổi mật khẩu thành công!');
      setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Lỗi đổi mật khẩu');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Hồ sơ Cá nhân</h1>
          <p className="page-subtitle">{user?.email} · {role}</p>
        </div>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <User size={32} color="white" />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid #e2e8f0' }}>
        {(['profile', 'password'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '0.75rem 1.5rem', border: 'none', background: 'none', cursor: 'pointer', fontWeight: tab === t ? 700 : 400, color: tab === t ? '#3b82f6' : '#64748b', borderBottom: tab === t ? '2px solid #3b82f6' : '2px solid transparent', marginBottom: '-2px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {t === 'profile' ? <><User size={16} /> Thông tin cá nhân</> : <><Lock size={16} /> Đổi mật khẩu</>}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form onSubmit={saveProfile} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', maxWidth: '700px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>Họ và Tên</label>
            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} className="form-input" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>Số điện thoại</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="form-input" placeholder="0xxxxxxxxx" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>Giới tính</label>
            <select value={gender} onChange={e => setGender(e.target.value)} className="form-input">
              <option value="">-- Chọn --</option>
              <option value="Male">Nam</option>
              <option value="Female">Nữ</option>
              <option value="Other">Khác</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>URL Ảnh đại diện</label>
            <input type="url" value={avatarURL} onChange={e => setAvatarURL(e.target.value)} className="form-input" placeholder="https://..." />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <button type="submit" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <Save size={18} /> Lưu thay đổi
            </button>
          </div>
        </form>
      )}

      {tab === 'password' && (
        <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '420px' }}>
          {[
            { label: 'Mật khẩu hiện tại', val: oldPwd, set: setOldPwd },
            { label: 'Mật khẩu mới (ít nhất 6 ký tự)', val: newPwd, set: setNewPwd },
            { label: 'Xác nhận mật khẩu mới', val: confirmPwd, set: setConfirmPwd },
          ].map(f => (
            <div key={f.label}>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>{f.label}</label>
              <input type="password" value={f.val} onChange={e => f.set(e.target.value)} className="form-input" required minLength={6} />
            </div>
          ))}
          
          <button type="submit" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', width: 'fit-content' }}>
            <Lock size={18} /> Đổi mật khẩu
          </button>
        </form>
      )}
    </div>
  );
}
