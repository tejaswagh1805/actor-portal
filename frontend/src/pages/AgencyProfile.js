import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { toBackendUrl } from '../utils/config';

const ROLE_COLORS = { actor: '#e50914', actress: '#f5a623', model: '#7ed321', writer: '#4a90e2', director: '#9b59b6' };

const AgencyProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [agency, setAgency]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showHire, setShowHire]   = useState(false);
  const [profiles, setProfiles]   = useState([]);
  const [hireForm, setHireForm]   = useState({ talentId: '', role: '', message: '', budget: '' });
  const [sending, setSending]     = useState(false);

  useEffect(() => {
    API.get(`/agency/${id}`)
      .then(res => setAgency(res.data))
      .catch(() => toast.error('Agency not found'))
      .finally(() => setLoading(false));
  }, [id]);

  // load talent profiles when hire modal opens
  useEffect(() => {
    if (showHire && profiles.length === 0) {
      API.get('/profiles?limit=50').then(res => setProfiles(res.data.profiles || [])).catch(() => {});
    }
  }, [showHire, profiles.length]);

  const handleSendHire = async (e) => {
    e.preventDefault();
    if (!hireForm.talentId) return toast.error('Select a talent');
    if (!hireForm.role.trim()) return toast.error('Enter the role/position');
    setSending(true);
    try {
      await API.post('/agency/hire', { ...hireForm, talentId: hireForm.talentId });
      toast.success('Hire request sent!');
      setShowHire(false);
      setHireForm({ talentId: '', role: '', message: '', budget: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="loading">Loading agency...</div>;
  if (!agency) return <div className="empty">Agency not found.</div>;

  const isOwner = user?._id === agency.user?._id;

  return (
    <div>
      {/* Hero */}
      <div className="profile-hero" style={{ marginBottom: '20px' }}>
        <div className="pv-img-wrap">
          {agency.logo ? (
            <img src={toBackendUrl(agency.logo)} alt={agency.agencyName} className="profile-hero-img" style={{ borderRadius: '16px' }} />
          ) : (
            <div className="profile-hero-img" style={{ borderRadius: '16px', background: 'linear-gradient(135deg,#4a90e2,#2f6fb8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🏢</div>
          )}
        </div>
        <div className="profile-hero-info">
          <div className="pv-headline">
            <div className="pv-name-row">
              <h2>{agency.agencyName}</h2>
              {agency.isVerified && <span className="verified-badge">✔ Verified</span>}
            </div>
            <div className="pv-topline">
              <span className="role-badge" style={{ background: '#4a90e2' }}>{agency.type} agency</span>
            </div>
          </div>

          <div className="pv-meta-grid">
            {agency.city    && <div className="pv-meta-card"><span className="pv-meta-icon">📍</span><div className="pv-meta-copy"><span>City</span><strong>{agency.city}</strong></div></div>}
            {agency.phone   && <div className="pv-meta-card"><span className="pv-meta-icon">📞</span><div className="pv-meta-copy"><span>Phone</span><strong>{agency.phone}</strong></div></div>}
            {agency.website && <div className="pv-meta-card"><span className="pv-meta-icon">🌐</span><div className="pv-meta-copy"><span>Website</span><strong><a href={agency.website} target="_blank" rel="noreferrer" style={{ color: '#4a90e2' }}>Visit</a></strong></div></div>}
          </div>

          <div className="profile-actions">
            {isOwner && <Link to="/agency/dashboard" className="pv-btn pv-btn-contact">⚙️ Manage Agency</Link>}
            {!isOwner && user && (
              <button className="pv-btn pv-btn-contact" onClick={() => setShowHire(true)}>📨 Send Hire Request</button>
            )}
            {!user && <Link to="/login" className="pv-btn pv-btn-contact">Login to Contact</Link>}
          </div>
        </div>
      </div>

      {agency.description && (
        <section className="profile-section"><h3>About</h3><p>{agency.description}</p></section>
      )}

      {agency.rolesHiring?.length > 0 && (
        <section className="profile-section">
          <h3>Currently Hiring</h3>
          <div className="tags">
            {agency.rolesHiring.map(r => (
              <span key={r} className="tag" style={{ borderColor: ROLE_COLORS[r], color: ROLE_COLORS[r] }}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </span>
            ))}
          </div>
        </section>
      )}

      {(agency.socialLinks?.instagram || agency.socialLinks?.linkedin || agency.socialLinks?.facebook) && (
        <section className="profile-section">
          <h3>Social Links</h3>
          <div className="social-links">
            {agency.socialLinks.instagram && <a href={agency.socialLinks.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {agency.socialLinks.linkedin  && <a href={agency.socialLinks.linkedin}  target="_blank" rel="noreferrer">LinkedIn</a>}
            {agency.socialLinks.facebook  && <a href={agency.socialLinks.facebook}  target="_blank" rel="noreferrer">Facebook</a>}
          </div>
        </section>
      )}

      <Link to="/agencies" className="btn-secondary" style={{ marginTop: '20px', display: 'inline-block' }}>← Back to Agencies</Link>

      {/* Hire Request Modal */}
      {showHire && (
        <div className="modal-backdrop" onClick={() => setShowHire(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3>Send Hire Request to {agency.agencyName}</h3>
              <button className="modal-close" onClick={() => setShowHire(false)}>✕</button>
            </div>
            <form onSubmit={handleSendHire}>
              <div className="form-group">
                <label>Select Talent *</label>
                <select value={hireForm.talentId} onChange={e => setHireForm({ ...hireForm, talentId: e.target.value })} required>
                  <option value="">-- Select a professional --</option>
                  {profiles.map(p => (
                    <option key={p._id} value={p.user?._id}>{p.user?.name} ({p.user?.role})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Role / Position *</label>
                <input placeholder="e.g. Lead Actor, Background Model" value={hireForm.role} onChange={e => setHireForm({ ...hireForm, role: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Budget / Compensation</label>
                <input placeholder="e.g. ₹50,000 per day" value={hireForm.budget} onChange={e => setHireForm({ ...hireForm, budget: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea rows={3} placeholder="Describe the project, shoot dates, requirements..." value={hireForm.message} onChange={e => setHireForm({ ...hireForm, message: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-primary" disabled={sending}>{sending ? 'Sending...' : 'Send Request 📨'}</button>
                <button type="button" className="btn-secondary" onClick={() => setShowHire(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgencyProfile;
