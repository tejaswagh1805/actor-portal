import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { toBackendUrl } from '../utils/config';

const ROLES  = ['actor', 'actress', 'model', 'writer', 'director'];
const TYPES  = ['talent', 'casting', 'modeling', 'production', 'management'];
const STATUS_COLORS = { pending: '#f5a623', accepted: '#7ed321', declined: '#e50914' };

const AgencyDashboard = () => {
  const navigate          = useNavigate();
  const logoRef           = useRef();
  const [tab, setTab]     = useState('profile');
  const [agency, setAgency]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [sent, setSent]             = useState([]);
  const [received, setReceived]     = useState([]);
  const [form, setForm]             = useState(null);

  useEffect(() => {
    API.get('/agency/me')
      .then(res => { setAgency(res.data); setForm(res.data); })
      .catch(() => { toast.error('No agency found. Please register first.'); navigate('/agency/register'); })
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => {
    if (tab === 'sent')     API.get('/agency/hire/sent').then(r => setSent(r.data)).catch(() => {});
    if (tab === 'received') API.get('/agency/hire/received').then(r => setReceived(r.data)).catch(() => {});
  }, [tab]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSocial = (e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [e.target.name]: e.target.value } });
  const toggleRole   = (r) => setForm(f => ({
    ...f,
    rolesHiring: f.rolesHiring.includes(r) ? f.rolesHiring.filter(x => x !== r) : [...f.rolesHiring, r]
  }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/agency/me', form);
      setAgency(res.data);
      toast.success('Agency updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    try {
      const res = await API.post('/agency/me/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setAgency(a => ({ ...a, logo: res.data.logo }));
      setForm(f => ({ ...f, logo: res.data.logo }));
      toast.success('Logo updated!');
    } catch { toast.error('Logo upload failed'); }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await API.put(`/agency/hire/${requestId}`, { status });
      setReceived(r => r.map(x => x._id === requestId ? { ...x, status } : x));
      toast.success(`Request ${status}!`);
    } catch { toast.error('Failed to respond'); }
  };

  if (loading) return <div className="loading">Loading agency dashboard...</div>;
  if (!form)   return null;

  return (
    <div>
      <div className="ep-header">
        <div>
          <h2>🏢 Agency Dashboard</h2>
          <p style={{ color: '#888', fontSize: '0.9rem', marginTop: '4px' }}>{agency?.agencyName}</p>
        </div>
        <Link to={`/agency/${agency?._id}`} className="btn-secondary">View Public Profile →</Link>
      </div>

      {/* Tabs */}
      <div className="adm-tabs" style={{ marginBottom: '24px' }}>
        {[['profile', '⚙️ Profile'], ['sent', '📤 Sent Requests'], ['received', '📥 Received Requests']].map(([key, label]) => (
          <button key={key} className={`adm-tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {/* ── PROFILE TAB ── */}
      {tab === 'profile' && (
        <form onSubmit={handleSave}>
          {/* Logo */}
          <div className="form-section">
            <h3>Agency Logo</h3>
            <div className="avatar-upload">
              {form.logo ? (
                <img src={toBackendUrl(form.logo)} alt="logo" className="avatar-preview" style={{ borderRadius: '12px' }} />
              ) : (
                <div style={{ width: '100px', height: '100px', borderRadius: '12px', background: 'linear-gradient(135deg,#4a90e2,#2f6fb8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>🏢</div>
              )}
              <div>
                <button type="button" className="btn-secondary" onClick={() => logoRef.current.click()}>Upload Logo</button>
                <input ref={logoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
                <p className="hint" style={{ marginTop: '6px' }}>JPG, PNG — max 5MB</p>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Agency Info</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Agency Name</label>
                <input name="agencyName" value={form.agencyName || ''} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select name="type" value={form.type || 'talent'} onChange={handleChange}>
                  {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>City</label>
                <input name="city" value={form.city || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" value={form.phone || ''} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Website</label>
                <input name="website" value={form.website || ''} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" rows={4} value={form.description || ''} onChange={handleChange} />
            </div>
          </div>

          <div className="form-section">
            <h3>Roles Hiring For</h3>
            <div className="role-grid">
              {ROLES.map(r => (
                <button key={r} type="button"
                  className={`role-btn ${form.rolesHiring?.includes(r) ? 'active' : ''}`}
                  onClick={() => toggleRole(r)}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-section">
            <h3>Social Links</h3>
            <div className="form-grid">
              <div className="form-group"><label>Instagram</label><input name="instagram" value={form.socialLinks?.instagram || ''} onChange={handleSocial} /></div>
              <div className="form-group"><label>LinkedIn</label><input name="linkedin" value={form.socialLinks?.linkedin || ''} onChange={handleSocial} /></div>
              <div className="form-group"><label>Facebook</label><input name="facebook" value={form.socialLinks?.facebook || ''} onChange={handleSocial} /></div>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      )}

      {/* ── SENT REQUESTS TAB ── */}
      {tab === 'sent' && (
        <div>
          {sent.length === 0 ? (
            <div className="empty">No hire requests sent yet.</div>
          ) : (
            <div className="admin-list">
              {sent.map(r => (
                <div key={r._id} className="admin-list-item">
                  <div>
                    <strong>{r.talent?.name} <span className="role-badge" style={{ fontSize: '0.7rem' }}>{r.talent?.role}</span></strong>
                    <p>Role: {r.role}{r.budget ? ` · Budget: ${r.budget}` : ''}</p>
                    {r.message && <p style={{ color: '#666', fontSize: '0.82rem' }}>{r.message}</p>}
                    <span className="admin-meta">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <span className="adm-badge" style={{ background: `${STATUS_COLORS[r.status]}22`, border: `1px solid ${STATUS_COLORS[r.status]}55`, color: STATUS_COLORS[r.status] }}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── RECEIVED REQUESTS TAB ── */}
      {tab === 'received' && (
        <div>
          {received.length === 0 ? (
            <div className="empty">No hire requests received yet.</div>
          ) : (
            <div className="admin-list">
              {received.map(r => (
                <div key={r._id} className="admin-list-item">
                  <div>
                    <strong>From: {r.agency?.agencyName}</strong>
                    <p>Role: {r.role}{r.budget ? ` · Budget: ${r.budget}` : ''}</p>
                    {r.message && <p style={{ color: '#888', fontSize: '0.84rem' }}>{r.message}</p>}
                    <span className="admin-meta">{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                    <span className="adm-badge" style={{ background: `${STATUS_COLORS[r.status]}22`, border: `1px solid ${STATUS_COLORS[r.status]}55`, color: STATUS_COLORS[r.status] }}>
                      {r.status}
                    </span>
                    {r.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="adm-btn adm-btn-approve" onClick={() => handleRespond(r._id, 'accepted')}>Accept</button>
                        <button className="adm-btn adm-btn-reject"  onClick={() => handleRespond(r._id, 'declined')}>Decline</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AgencyDashboard;
