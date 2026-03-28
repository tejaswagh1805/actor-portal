import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { placeholderImage, toBackendUrl } from '../utils/config';

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=1600&q=80&auto=format&fit=crop',
    tag: 'Trusted by 10,000+ Professionals',
    title: 'Where Talent Meets Opportunity',
    subtitle: 'The #1 professional platform for actors, models, writers & directors in India'
  },
  {
    image: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1600&q=80&auto=format&fit=crop',
    tag: 'Gallery · Skills · Experience',
    title: 'Build Your Professional Portfolio',
    subtitle: 'Upload photos, showcase skills, and get discovered by top casting directors'
  },
  {
    image: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1600&q=80&auto=format&fit=crop',
    tag: 'Actors · Models · Directors · Writers',
    title: 'Get Discovered. Get Cast.',
    subtitle: 'Connect with industry professionals and land your dream role today'
  }
];

const STATS = [
  { number: '10K+', label: 'Registered Professionals' },
  { number: '500+', label: 'Casting Calls Posted' },
  { number: '50+',  label: 'Production Houses' },
  { number: '95%',  label: 'Success Rate' }
];

const ROLES = [
  { icon: '🎭', title: 'Actors & Actresses', desc: 'Showcase your talent, filmography and get noticed by top casting directors across the country.', color: '#e50914' },
  { icon: '📸', title: 'Models',             desc: 'Build a stunning portfolio, upload your best shots and connect with top fashion brands.',       color: '#f5a623' },
  { icon: '✍️', title: 'Writers',            desc: 'Share your scripts, screenplays and creative work with producers looking for fresh stories.',   color: '#7ed321' },
  { icon: '🎬', title: 'Directors',          desc: 'Highlight your directorial vision, past projects and find the right cast for your next film.',  color: '#4a90e2' }
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create Account', desc: 'Register with your name, email and select your professional role.' },
  { step: '02', title: 'Build Profile',  desc: 'Add your bio, skills, experience, photos and social links.' },
  { step: '03', title: 'Get Discovered', desc: 'Your profile goes live and casting directors can find you instantly.' }
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', role: 'Actress',  text: 'I got my first web series role within 2 weeks of creating my profile here. This platform is a game changer!', avatar: 'PS' },
  { name: 'Rahul Mehta',  role: 'Director', text: 'Found the perfect cast for my short film in just 3 days. The filtering by role makes it so easy.',            avatar: 'RM' },
  { name: 'Anjali Singh', role: 'Model',    text: 'My portfolio looks so professional now. Already got 3 brand collaboration offers this month!',                 avatar: 'AS' }
];

const Home = () => {
  const { user } = useAuth();
  const [current, setCurrent]       = useState(0);
  const [recentMembers, setRecent]  = useState([]);

  useEffect(() => {
    const t = setInterval(() => setCurrent(p => (p + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    API.get('/profiles/recent')
      .then(res => setRecent(res.data))
      .catch(() => {});
  }, []);

  const prev = () => setCurrent(p => (p - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setCurrent(p => (p + 1) % SLIDES.length);

  return (
    <>
      {/* ── HERO SLIDER — full viewport width ── */}
      <section className="hp-hero">
        {SLIDES.map((s, i) => (
          <div
            key={i}
            className={`hp-slide ${i === current ? 'hp-slide-active' : ''}`}
            style={{ backgroundImage: `url(${s.image})` }}
          />
        ))}
        <div className="hp-hero-overlay" />
        <div className="hp-hero-body">
          <span className="hp-tag">{SLIDES[current].tag}</span>
          <h1 className="hp-title">{SLIDES[current].title}</h1>
          <p className="hp-subtitle">{SLIDES[current].subtitle}</p>
          <div className="hp-btns">
            {user ? (
              <Link to="/dashboard" className="hp-btn-red">Go to Dashboard →</Link>
            ) : (
              <>
                <Link to="/register" className="hp-btn-red">Join Free Today →</Link>
                <Link to="/explore"  className="hp-btn-ghost">Explore Profiles</Link>
              </>
            )}
          </div>
        </div>
        <button className="hp-arrow hp-arrow-left"  onClick={prev}>&#8249;</button>
        <button className="hp-arrow hp-arrow-right" onClick={next}>&#8250;</button>
        <div className="hp-dots">
          {SLIDES.map((_, i) => (
            <button key={i} className={`hp-dot ${i === current ? 'hp-dot-active' : ''}`} onClick={() => setCurrent(i)} />
          ))}
        </div>
      </section>

      {/* ── All sections below use max-width container ── */}
      <div className="hp-body">

        {/* STATS */}
        <section className="hp-stats">
          {STATS.map(s => (
            <div key={s.label} className="hp-stat">
              <span className="hp-stat-num">{s.number}</span>
              <span className="hp-stat-lbl">{s.label}</span>
            </div>
          ))}
        </section>

        {/* WHO IS IT FOR */}
        <section className="hp-section">
          <div className="hp-sec-header">
            <span className="hp-sec-tag">Who It's For</span>
            <h2>One Platform for All Creative Professionals</h2>
            <p>Whether you're in front of the camera or behind it — this is your home</p>
          </div>
          <div className="hp-roles">
            {ROLES.map(r => (
              <div key={r.title} className="hp-role-card" style={{ '--ac': r.color }}>
                <span className="hp-role-icon">{r.icon}</span>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
                <Link to="/register" className="hp-role-link">Get Started →</Link>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="hp-how">
          <div className="hp-sec-header">
            <span className="hp-sec-tag">Simple Process</span>
            <h2>How It Works</h2>
            <p>Get your professional profile live in under 5 minutes</p>
          </div>
          <div className="hp-how-grid">
            {HOW_IT_WORKS.map((h, i) => (
              <div key={h.step} className="hp-how-card">
                <div className="hp-how-step">{h.step}</div>
                {i < HOW_IT_WORKS.length - 1 && <span className="hp-how-arrow">→</span>}
                <h3>{h.title}</h3>
                <p>{h.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="hp-section">
          <div className="hp-sec-header">
            <span className="hp-sec-tag">Success Stories</span>
            <h2>What Professionals Say</h2>
            <p>Real stories from real people who found success on our platform</p>
          </div>
          <div className="hp-testi-grid">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="hp-testi-card">
                <div className="hp-stars">★★★★★</div>
                <p className="hp-testi-text">"{t.text}"</p>
                <div className="hp-testi-author">
                  <div className="hp-testi-avatar">{t.avatar}</div>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RECENTLY JOINED */}
        {recentMembers.length > 0 && (
          <section className="hp-section">
            <div className="hp-sec-header">
              <span className="hp-sec-tag">New Members</span>
              <h2>Recently Joined Professionals</h2>
              <p>Fresh talent that just joined the platform — discover them first</p>
            </div>
            <div className="hp-recent-grid">
              {recentMembers.map(p => (
                <Link to={`/profile/${p._id}`} key={p._id} className="hp-recent-card">
                  <div className="hp-recent-img-wrap">
                    <img
                      src={p.profileImage ? toBackendUrl(p.profileImage) : placeholderImage('?', 80, 80)}
                      alt={p.user?.name}
                    />
                    {p.isVerified && <span className="hp-verified-dot" title="Verified">✔</span>}
                  </div>
                  <strong>{p.user?.name}</strong>
                  <span className="role-badge" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{p.user?.role}</span>
                  {p.nationality && <span className="hp-recent-nat">{p.nationality}</span>}
                </Link>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: '28px' }}>
              <Link to="/explore" className="hp-btn-ghost" style={{ display: 'inline-block' }}>View All Professionals →</Link>
            </div>
          </section>
        )}

        {/* CTA */}
        {!user && (
          <section className="hp-cta">
            <h2>Ready to Start Your Journey?</h2>
            <p>Join thousands of professionals already building their careers on Actor Portal</p>
            <div className="hp-btns">
              <Link to="/register" className="hp-btn-red">Create Free Account →</Link>
              <Link to="/explore"  className="hp-btn-ghost">Browse Profiles</Link>
            </div>
          </section>
        )}

      </div>
    </>
  );
};

export default Home;
