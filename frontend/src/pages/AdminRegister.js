import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const ROLES = ['actor', 'actress', 'model', 'writer', 'director'];

const AdminRegister = () => {
  const { setUserData } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '', adminSecret: '' });
  const [loading, setLoading] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.role) return toast.error('Please select a role');
    if (!form.adminSecret) return toast.error('Admin secret key is required');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register-admin', form);
      setUserData(data);
      toast.success('Admin account created!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>🛡️ Admin Register</h2>
        <p className="auth-subtitle">Create an admin account with your secret key</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" placeholder="Admin full name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" placeholder="admin@email.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} minLength={6} required />
          </div>
          <div className="form-group">
            <label>Role</label>
            <div className="role-grid">
              {ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`role-btn ${form.role === r ? 'active' : ''}`}
                  onClick={() => setForm({ ...form, role: r })}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Admin Secret Key</label>
            <div style={{ position: 'relative' }}>
              <input
                name="adminSecret"
                type={showSecret ? 'text' : 'password'}
                placeholder="Enter admin secret key"
                value={form.adminSecret}
                onChange={handleChange}
                required
                style={{ paddingRight: '70px' }}
              />
              <button
                type="button"
                onClick={() => setShowSecret(p => !p)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '0.8rem' }}
              >
                {showSecret ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Creating Admin...' : 'Create Admin Account'}
          </button>
        </form>
        <p className="auth-footer">
          Regular user? <Link to="/register">Register here</Link> · <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default AdminRegister;
