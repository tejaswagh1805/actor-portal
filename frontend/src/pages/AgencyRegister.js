import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const ROLES   = ['actor', 'actress', 'model', 'writer', 'director'];
const TYPES   = ['talent', 'casting', 'modeling', 'production', 'management'];

const AgencyRegister = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading]     = useState(false);
  const [checking, setChecking]   = useState(true);
  const [form, setForm] = useState({
    agencyName: '', type: 'talent', description: '', website: '',
    phone: '', city: '', rolesHiring: [],
    socialLinks: { instagram: '', linkedin: '', facebook: '' }
  });

  useEffect(() => {
    API.get('/agency/me')
      .then(() => { toast('You already have an agency registered.'); navigate('/agency/dashboard'); })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [navigate]);

  const toggleRole = (r) => setForm(f => ({
    ...f,
    rolesHiring: f.rolesHiring.includes(r) ? f.rolesHiring.filter(x => x !== r) : [...f.rolesHiring, r]
  }));

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSocial = (e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [e.target.name]: e.target.value } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.agencyName.trim()) return toast.error('Agency name is required');
    if (form.rolesHiring.length === 0) return toast.error('Select at least one role you are hiring for');
    setLoading(true);
    try {
      await API.post('/agency/register', form);
      toast.success('Agency registered successfully!');
      navigate('/agency/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (checking) return <div className="loading">Checking...</div>;

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>
      <div className="ep-header">
        <h2>🏢 Register Your Agency</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Agency Info</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Agency Name *</label>
              <input name="agencyName" placeholder="e.g. StarCast Talent Agency" value={form.agencyName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Agency Type</label>
              <select name="type" value={form.type} onChange={handleChange}>
                {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>City</label>
              <input name="city" placeholder="e.g. Mumbai" value={form.city} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Website</label>
              <input name="website" placeholder="https://youragency.com" value={form.website} onChange={handleChange} />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" rows={4} placeholder="Tell talent about your agency, what you do, and who you're looking for..." value={form.description} onChange={handleChange} />
          </div>
        </div>

        <div className="form-section">
          <h3>Roles You're Hiring For *</h3>
          <div className="role-grid">
            {ROLES.map(r => (
              <button key={r} type="button"
                className={`role-btn ${form.rolesHiring.includes(r) ? 'active' : ''}`}
                onClick={() => toggleRole(r)}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="form-section">
          <h3>Social Links</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Instagram</label>
              <input name="instagram" placeholder="https://instagram.com/youragency" value={form.socialLinks.instagram} onChange={handleSocial} />
            </div>
            <div className="form-group">
              <label>LinkedIn</label>
              <input name="linkedin" placeholder="https://linkedin.com/company/youragency" value={form.socialLinks.linkedin} onChange={handleSocial} />
            </div>
            <div className="form-group">
              <label>Facebook</label>
              <input name="facebook" placeholder="https://facebook.com/youragency" value={form.socialLinks.facebook} onChange={handleSocial} />
            </div>
          </div>
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Registering...' : '🏢 Register Agency'}
        </button>
      </form>
    </div>
  );
};

export default AgencyRegister;
