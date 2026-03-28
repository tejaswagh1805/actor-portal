import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { ProfileSkeleton } from '../components/common/Skeleton';
import { placeholderImage, toBackendUrl } from '../utils/config';

const BOOKMARKS_KEY = 'ap_bookmarks';
const getBookmarks  = () => { try { return JSON.parse(localStorage.getItem(BOOKMARKS_KEY)) || []; } catch { return []; } };
const saveBookmarks = (list) => localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));

// ── Contact Info Section ──────────────────────────────────
const ContactInfo = ({ profile }) => (
  <section className="profile-section">
    <h3>📬 Contact Details</h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {profile.user?.email && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.2rem' }}>✉️</span>
          <div>
            <span style={{ color: '#888', fontSize: '0.78rem', display: 'block' }}>Email</span>
            <a href={`mailto:${profile.user.email}`} style={{ color: '#e50914', fontSize: '0.95rem' }}>{profile.user.email}</a>
          </div>
        </div>
      )}
      {profile.phone && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.2rem' }}>📞</span>
          <div>
            <span style={{ color: '#888', fontSize: '0.78rem', display: 'block' }}>Phone</span>
            <a href={`tel:${profile.phone}`} style={{ color: '#e50914', fontSize: '0.95rem' }}>{profile.phone}</a>
          </div>
        </div>
      )}
      {profile.city && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '1.2rem' }}>📍</span>
          <div>
            <span style={{ color: '#888', fontSize: '0.78rem', display: 'block' }}>Location</span>
            <span style={{ color: '#e0e0e0', fontSize: '0.95rem' }}>{profile.city}</span>
          </div>
        </div>
      )}
    </div>
  </section>
);

// ── Image Carousel ───────────────────────────────────────
const Carousel = ({ images }) => {
  const [idx, setIdx] = useState(0);
  if (!images?.length) return null;
  const prev = () => setIdx(i => (i - 1 + images.length) % images.length);
  const next = () => setIdx(i => (i + 1) % images.length);
  return (
    <div className="carousel">
      <div className="carousel-main">
        <img src={toBackendUrl(images[idx])} alt={`slide-${idx}`} className="carousel-img" />
        {images.length > 1 && (
          <>
            <button className="carousel-btn carousel-prev" onClick={prev}>&#8249;</button>
            <button className="carousel-btn carousel-next" onClick={next}>&#8250;</button>
            <span className="carousel-counter">{idx + 1} / {images.length}</span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="carousel-thumbs">
          {images.map((img, i) => (
            <img
              key={i}
              src={toBackendUrl(img)}
              alt={`thumb-${i}`}
              className={`carousel-thumb ${i === idx ? 'active' : ''}`}
              onClick={() => setIdx(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ── Work Type Badge ───────────────────────────────────────
const TYPE_COLORS = { film: '#e50914', series: '#4a90e2', show: '#f5a623', ad: '#7ed321', theatre: '#9b59b6', other: '#888' };

// ── Star Rating Input ─────────────────────────────────────
const StarInput = ({ value, onChange }) => (
  <div className="star-input">
    {[1,2,3,4,5].map(s => (
      <button key={s} type="button" className={`star-btn ${s <= value ? 'filled' : ''}`} onClick={() => onChange(s)}>★</button>
    ))}
  </div>
);

// ── Star Display ──────────────────────────────────────────
const StarDisplay = ({ rating, total }) => (
  <div className="star-display">
    <span className="star-display-stars">
      {[1,2,3,4,5].map(s => (
        <span key={s} className={s <= Math.round(rating) ? 'star-filled' : 'star-empty'}>★</span>
      ))}
    </span>
    <span className="star-display-num">{rating > 0 ? rating.toFixed(1) : '0.0'}</span>
    <span className="star-display-count">({total} review{total !== 1 ? 's' : ''})</span>
  </div>
);



// ── Main ──────────────────────────────────────────────────
const ProfileView = () => {
  const { id } = useParams();
  const { user: authUser }            = useAuth();
  const [profile, setProfile]         = useState(null);
  const [loading, setLoading]         = useState(true);
  const [bookmarked, setBookmarked]   = useState(false);
  const [followData, setFollowData]   = useState({ isFollowing: false, followers: 0 });

  // reviews state
  const [reviews, setReviews]         = useState([]);
  const [myRating, setMyRating]       = useState(0);
  const [myComment, setMyComment]     = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [myReview, setMyReview]       = useState(null);
  const [similar, setSimilar]          = useState([]);

  useEffect(() => {
    API.get(`/profiles/${id}`)
      .then(res => {
        setProfile(res.data);
        setBookmarked(getBookmarks().some(b => b._id === res.data._id));
      })
      .catch(() => toast.error('Profile not found'))
      .finally(() => setLoading(false));

    API.get(`/reviews/${id}`)
      .then(res => {
        setReviews(res.data);
        if (authUser) {
          const mine = res.data.find(r => r.reviewer?._id === authUser._id);
          if (mine) { setMyReview(mine); setMyRating(mine.rating); setMyComment(mine.comment); }
        }
      })
      .catch(() => {});

    API.get(`/profiles/${id}/similar`)
      .then(res => setSimilar(res.data))
      .catch(() => {});

    if (authUser) {
      API.get(`/follow/${id}/status`)
        .then(res => setFollowData(res.data))
        .catch(() => {});
    }
  }, [id, authUser]);

  const handleBookmark = () => {
    if (!authUser) { toast.error('Please login to bookmark profiles'); return; }
    const bm = getBookmarks();
    if (bookmarked) {
      saveBookmarks(bm.filter(b => b._id !== profile._id));
      setBookmarked(false);
      toast.success('Bookmark removed');
    } else {
      saveBookmarks([...bm, { _id: profile._id, name: profile.user?.name, role: profile.user?.role, profileImage: profile.profileImage, nationality: profile.nationality }]);
      setBookmarked(true);
      toast.success('Profile bookmarked! ⭐');
    }
  };

  const handleFollow = async () => {
    if (!authUser) return toast.error('Please login to follow');
    try {
      if (followData.isFollowing) {
        await API.delete(`/follow/${id}`);
        setFollowData(p => ({ ...p, isFollowing: false, followers: p.followers - 1 }));
        toast.success('Unfollowed');
      } else {
        await API.post(`/follow/${id}`);
        setFollowData(p => ({ ...p, isFollowing: true, followers: p.followers + 1 }));
        toast.success('Following!');
      }
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleShare = async () => {
    const url  = window.location.href;
    const text = `Check out ${profile.user?.name}'s profile on ActorPortal!`;
    if (navigator.share) { try { await navigator.share({ title: profile.user?.name, text, url }); } catch {} }
    else { await navigator.clipboard.writeText(url); toast.success('Profile link copied! 🔗'); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!myRating) return toast.error('Please select a star rating');
    setSubmitting(true);
    try {
      await API.post(`/reviews/${id}`, { rating: myRating, comment: myComment });
      toast.success(myReview ? 'Review updated!' : 'Review submitted!');
      const res = await API.get(`/reviews/${id}`);
      setReviews(res.data);
      const mine = res.data.find(r => r.reviewer?._id === authUser._id);
      setMyReview(mine || null);
      // refresh avgRating on profile
      const pRes = await API.get(`/profiles/${id}`);
      setProfile(pRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await API.delete(`/reviews/${id}`);
      toast.success('Review deleted');
      setMyReview(null); setMyRating(0); setMyComment('');
      const res = await API.get(`/reviews/${id}`);
      setReviews(res.data);
      const pRes = await API.get(`/profiles/${id}`);
      setProfile(pRes.data);
    } catch { toast.error('Failed to delete review'); }
  };

  if (loading) return <ProfileSkeleton />;
  if (!profile) return <div className="empty">Profile not found.</div>;

  const { user, bio, age, gender, nationality, height, weight, languages, skills,
          experience, profileImage, gallery, videoReel, resume, socialLinks,
          isVerified, avgRating, totalReviews, viewCount, awards, workExperience } = profile;

  const isOwnProfile = authUser?._id === user?._id;
  const heroMeta = [
    nationality ? { icon: '🌍', label: 'Nationality', value: nationality } : null,
    age ? { icon: '🎂', label: 'Age', value: `${age} years` } : null,
    gender ? { icon: '👤', label: 'Gender', value: gender } : null,
    height ? { icon: '📏', label: 'Height', value: height } : null,
    weight ? { icon: '⚖️', label: 'Weight', value: weight } : null
  ].filter(Boolean);

  return (
    <div className="profile-view">

      {/* ── HERO ── */}
      <div className="profile-hero">
        <div className="pv-img-wrap">
          <div className="pv-img-glow" />
          <img
            src={profileImage ? toBackendUrl(profileImage) : placeholderImage('No Photo', 200, 200)}
            alt={user?.name}
            className="profile-hero-img"
          />
          {isVerified && <span className="verified-badge-img" title="Verified Professional">✔</span>}
        </div>
        <div className="profile-hero-info">
          <div className="pv-headline">
            <div className="pv-name-row">
              <h2>{user?.name}</h2>
              {isVerified && <span className="verified-badge">✔ Verified</span>}
            </div>
            <div className="pv-topline">
              <span className="role-badge">{user?.role}</span>
              <div className="pv-rating-wrap">
                <StarDisplay rating={avgRating || 0} total={totalReviews || 0} />
              </div>
            </div>
          </div>
          <div className="pv-stats-row">
            <div className="pv-stat-pill pv-stat-pill-primary">
              <span className="pv-stat-icon">👁️</span>
              <div>
                <strong>{viewCount || 0}</strong>
                <span>Profile views</span>
              </div>
            </div>
            {followData.followers > 0 && (
              <div className="pv-stat-pill">
                <span className="pv-stat-icon">👥</span>
                <div>
                  <strong>{followData.followers}</strong>
                  <span>Followers</span>
                </div>
              </div>
            )}
          </div>

          {heroMeta.length > 0 && (
            <div className="pv-meta-grid">
              {heroMeta.map((item) => (
                <div key={item.label} className="pv-meta-card">
                  <span className="pv-meta-icon">{item.icon}</span>
                  <div className="pv-meta-copy">
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="profile-actions">

            {!isOwnProfile && authUser && (
              <button className={`pv-btn ${followData.isFollowing ? 'pv-btn-following' : 'pv-btn-follow'}`} onClick={handleFollow}>
                {followData.isFollowing ? '✓ Following' : '+ Follow'}
              </button>
            )}
            <button className={`pv-btn pv-btn-bookmark ${bookmarked ? 'bookmarked' : ''}`} onClick={handleBookmark}>
              {bookmarked ? '⭐ Saved' : '☆ Save'}
            </button>
            <button className="pv-btn pv-btn-share" onClick={handleShare}>🔗 Share</button>
          </div>
        </div>
      </div>

      {/* existing sections — untouched */}
      {bio && <section className="profile-section"><h3>About</h3><p>{bio}</p></section>}

      {!isOwnProfile && <ContactInfo profile={profile} />}

      {skills?.length > 0 && (
        <section className="profile-section">
          <h3>Skills</h3>
          <div className="tags">{skills.map((s, i) => <span key={i} className="tag">{s}</span>)}</div>
        </section>
      )}

      {languages?.length > 0 && (
        <section className="profile-section">
          <h3>Languages</h3>
          <div className="tags">{languages.map((l, i) => <span key={i} className="tag">{l}</span>)}</div>
        </section>
      )}

      {experience && <section className="profile-section"><h3>Experience</h3><p>{experience}</p></section>}

      {(socialLinks?.instagram || socialLinks?.twitter || socialLinks?.facebook || socialLinks?.imdb) && (
        <section className="profile-section">
          <h3>Social Links</h3>
          <div className="social-links">
            {socialLinks.instagram && <a href={socialLinks.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {socialLinks.twitter   && <a href={socialLinks.twitter}   target="_blank" rel="noreferrer">Twitter</a>}
            {socialLinks.facebook  && <a href={socialLinks.facebook}  target="_blank" rel="noreferrer">Facebook</a>}
            {socialLinks.imdb      && <a href={socialLinks.imdb}      target="_blank" rel="noreferrer">IMDb</a>}
          </div>
        </section>
      )}

      {gallery?.length > 0 && (
        <section className="profile-section">
          <h3>Gallery</h3>
          <Carousel images={gallery} />
        </section>
      )}

      {awards?.length > 0 && (
        <section className="profile-section">
          <h3>🏆 Awards & Achievements</h3>
          <div className="awards-list">
            {awards.map((a, i) => (
              <div key={i} className="award-item">
                <div className="award-icon">🏆</div>
                <div>
                  <strong>{a.title}</strong>
                  {a.year && <span className="award-year">{a.year}</span>}
                  {a.description && <p>{a.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {workExperience?.length > 0 && (
        <section className="profile-section">
          <h3>🎬 Work Experience</h3>
          <div className="timeline">
            {workExperience.map((w, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot" style={{ background: TYPE_COLORS[w.type] || '#888' }} />
                <div className="timeline-content">
                  <div className="timeline-header">
                    <strong>{w.title}</strong>
                    <span className="timeline-type-badge" style={{ background: TYPE_COLORS[w.type] || '#888' }}>{w.type}</span>
                    {w.year && <span className="timeline-year">{w.year}</span>}
                  </div>
                  {w.role && <p className="timeline-role">🎥 {w.role}</p>}
                  {w.description && <p className="timeline-desc">{w.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {videoReel && (
        <section className="profile-section">
          <h3>Video Showreel</h3>
          <video src={toBackendUrl(videoReel)} controls className="video-preview" />
        </section>
      )}

      {resume && (
        <section className="profile-section">
          <h3>Resume / CV</h3>
          <a href={toBackendUrl(resume)} target="_blank" rel="noreferrer" className="resume-link">📄 Download Resume</a>
        </section>
      )}

      {/* ── RATINGS & REVIEWS ── */}
      <section className="profile-section">
        <h3>Ratings & Reviews</h3>

        {/* write / edit review */}
        {authUser && !isOwnProfile && (
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <p className="review-form-label">{myReview ? 'Update your review' : 'Write a review'}</p>
            <StarInput value={myRating} onChange={setMyRating} />
            <textarea
              className="review-textarea"
              rows={3}
              placeholder="Share your experience..."
              value={myComment}
              onChange={e => setMyComment(e.target.value)}
              required
            />
            <div className="review-form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : myReview ? 'Update Review' : 'Submit Review'}
              </button>
              {myReview && (
                <button type="button" className="btn-secondary" onClick={handleDeleteReview}>Delete</button>
              )}
            </div>
          </form>
        )}

        {!authUser && (
          <p className="review-login-hint"><Link to="/login">Login</Link> to leave a review</p>
        )}

        {/* reviews list */}
        {reviews.length === 0 ? (
          <p className="review-empty">No reviews yet. Be the first!</p>
        ) : (
          <div className="reviews-list">
            {reviews.map(r => (
              <div key={r._id} className={`review-card ${r.reviewer?._id === authUser?._id ? 'my-review' : ''}`}>
                <div className="review-card-header">
                  <div className="review-avatar">{r.reviewer?.name?.charAt(0).toUpperCase()}</div>
                  <div>
                    <strong>{r.reviewer?.name}</strong>
                    <span className="review-role">{r.reviewer?.role}</span>
                  </div>
                  <div className="review-stars">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={s <= r.rating ? 'star-filled' : 'star-empty'}>★</span>
                    ))}
                  </div>
                  <span className="review-date">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>
                <p className="review-comment">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <Link to="/explore" className="btn-secondary" style={{ marginTop: '20px', display: 'inline-block' }}>← Back to Explore</Link>

      {/* ── SIMILAR PROFILES ── */}
      {similar.length > 0 && (
        <div className="similar-section">
          <h3>👥 Similar Professionals</h3>
          <div className="similar-grid">
            {similar.map(p => (
              <Link to={`/profile/${p._id}`} key={p._id} className="similar-card">
                <div className="similar-img-wrap">
                  <img
                    src={p.profileImage ? toBackendUrl(p.profileImage) : placeholderImage('?', 60, 60)}
                    alt={p.user?.name}
                  />
                  {p.isVerified && <span className="similar-verified">✔</span>}
                </div>
                <div className="similar-info">
                  <strong>{p.user?.name}</strong>
                  <span className="role-badge" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>{p.user?.role}</span>
                  {p.nationality && <span>{p.nationality}</span>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default ProfileView;
