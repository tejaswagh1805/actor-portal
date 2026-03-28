import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { toBackendUrl, placeholderImage } from '../utils/config';

const TYPES = ['all', 'talent', 'casting', 'modeling', 'production', 'management'];

const Agencies = () => {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [type, setType]         = useState('all');

  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== 'all') params.set('type', type);
    if (search) params.set('search', search);
    API.get(`/agency?${params}`)
      .then(res => setAgencies(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [type, search]);

  return (
    <div className="cp-page">
      <div className="cp-hero casting-hero" style={{ background: 'linear-gradient(135deg, #0a0a1a 0%, #12122a 100%)', borderColor: '#1a1a40' }}>
        <div className="cp-hero-content">
          <span className="cp-hero-tag">🏢 AGENCIES</span>
          <h1>Professional Hiring Agencies</h1>
          <p>Connect with top talent agencies, casting houses and production companies looking for actors, models, directors & more.</p>
          <div className="cp-hero-stats">
            <div className="cp-hero-stat"><strong>{agencies.length}</strong><span>Agencies</span></div>
          </div>
        </div>
        <Link to="/agency/register" className="cp-post-btn">+ Register Your Agency</Link>
      </div>

      {/* search */}
      <div className="explore-search-wrap" style={{ marginBottom: '12px' }}>
        <input
          className="explore-search"
          placeholder="🔍  Search agencies by name or city..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
      </div>

      {/* type filter */}
      <div className="cp-filter-bar">
        {TYPES.map(t => (
          <button key={t} className={`cp-filter-btn ${type === t ? 'active' : ''}`} onClick={() => setType(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading agencies...</div>
      ) : agencies.length === 0 ? (
        <div className="cp-empty">
          <span>🏢</span>
          <p>No agencies found.</p>
          <Link to="/agency/register" className="btn-primary" style={{ display: 'inline-block', marginTop: '12px' }}>Register Your Agency</Link>
        </div>
      ) : (
        <div className="cp-grid">
          {agencies.map(a => (
            <Link to={`/agency/${a._id}`} key={a._id} className="cp-card" style={{ textDecoration: 'none' }}>
              <div className="cp-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {a.logo ? (
                    <img src={toBackendUrl(a.logo)} alt={a.agencyName} style={{ width: '48px', height: '48px', borderRadius: '10px', objectFit: 'cover', border: '1px solid #2a2a2a' }} />
                  ) : (
                    <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'linear-gradient(135deg,#4a90e2,#2f6fb8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>🏢</div>
                  )}
                  <div>
                    <p className="cp-card-title" style={{ margin: 0 }}>{a.agencyName}</p>
                    {a.isVerified && <span className="verified-badge" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>✔ Verified</span>}
                  </div>
                </div>
                <span className="cp-type-badge" style={{ background: '#4a90e2' }}>{a.type}</span>
              </div>

              {a.description && <p className="cp-card-desc">{a.description.slice(0, 120)}{a.description.length > 120 ? '...' : ''}</p>}

              {a.rolesHiring?.length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {a.rolesHiring.map(r => (
                    <span key={r} className="tag" style={{ fontSize: '0.75rem', padding: '3px 10px' }}>{r}</span>
                  ))}
                </div>
              )}

              <div className="cp-card-meta">
                {a.city && <span>📍 {a.city}</span>}
                {a.website && <span>🌐 Website</span>}
                {a.phone && <span>📞 {a.phone}</span>}
              </div>

              <div className="cp-card-footer">
                <div className="cp-posted-by">
                  <div className="cp-avatar">{a.user?.name?.charAt(0).toUpperCase()}</div>
                  <div><strong>{a.user?.name}</strong><span>{a.user?.role}</span></div>
                </div>
                <span className="cp-apply-btn">View Agency →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Agencies;
