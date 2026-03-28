import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { placeholderImage, toBackendUrl } from '../utils/config';

// ── completion score ──────────────────────────────────────
const calcCompletion = (form, profileImage, gallery, videoReel, resume) => {
  const checks = [
    !!profileImage,
    !!form.bio,
    !!form.age,
    !!form.gender,
    !!form.nationality,
    !!form.height,
    !!form.weight,
    form.skills.length > 0,
    form.languages.length > 0,
    !!form.experience,
    gallery.length > 0,
    !!videoReel,
    !!resume,
    !!(form.socialLinks.instagram || form.socialLinks.twitter || form.socialLinks.facebook || form.socialLinks.imdb)
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
};

const EditProfile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    bio: '', age: '', gender: '', nationality: '', height: '', weight: '',
    languages: '', skills: '', experience: '',
    socialLinks: { instagram: '', twitter: '', facebook: '', imdb: '' },
    isPublic: true,
    city: '', phone: ''
  });
  const [profileImage, setProfileImage] = useState('');
  const [avatarFile, setAvatarFile]     = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [gallery, setGallery]           = useState([]);
  const [videoReel, setVideoReel]       = useState('');
  const [videoFile, setVideoFile]       = useState(null);
  const [resume, setResume]             = useState('');
  const [resumeFile, setResumeFile]     = useState(null);
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);
  const [showPreview, setShowPreview]   = useState(false);
  const [isVerified, setIsVerified]     = useState(false);
  const [verifying, setVerifying]       = useState(false);
  const [awards, setAwards]             = useState([]);
  const [workExp, setWorkExp]           = useState([]);

  useEffect(() => {
    API.get('/profiles/me').then((res) => {
      const p = res.data;
      setForm({
        bio: p.bio || '', age: p.age || '', gender: p.gender || '',
        nationality: p.nationality || '', height: p.height || '', weight: p.weight || '',
        languages: p.languages?.join(', ') || '',
        skills: p.skills?.join(', ') || '',
        experience: p.experience || '',
        socialLinks: p.socialLinks || { instagram: '', twitter: '', facebook: '', imdb: '' },
        isPublic: p.isPublic !== false,
        city: p.city || '',
        phone: p.phone || ''
      });
      setProfileImage(p.profileImage || '');
      setGallery(p.gallery || []);
      setVideoReel(p.videoReel || '');
      setResume(p.resume || '');
      setIsVerified(p.isVerified || false);
      setAwards(p.awards || []);
      setWorkExp(p.workExperience || []);
    }).catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
  };
  const handleSocialChange = (e) =>
    setForm({ ...form, socialLinks: { ...form.socialLinks, [e.target.name]: e.target.value } });

  // delete one gallery image
  const handleDeleteGallery = async (imgUrl) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      await API.delete('/profiles/me/gallery', { data: { imageUrl: imgUrl } });
      setGallery(prev => prev.filter(i => i !== imgUrl));
      toast.success('Image deleted');
    } catch {
      toast.error('Failed to delete image');
    }
  };

  // ── Awards helpers ──
  const addAward = () => setAwards([...awards, { title: '', year: '', description: '' }]);
  const updateAward = (i, field, val) => {
    const updated = [...awards];
    updated[i] = { ...updated[i], [field]: val };
    setAwards(updated);
  };
  const removeAward = (i) => setAwards(awards.filter((_, idx) => idx !== i));

  // ── Work Experience helpers ──
  const addWork = () => setWorkExp([...workExp, { title: '', type: 'film', role: '', year: '', description: '' }]);
  const updateWork = (i, field, val) => {
    const updated = [...workExp];
    updated[i] = { ...updated[i], [field]: val };
    setWorkExp(updated);
  };
  const removeWork = (i) => setWorkExp(workExp.filter((_, idx) => idx !== i));

  const handleRequestVerify = async () => {
    setVerifying(true);
    try {
      await API.post('/profiles/me/verify');
      setIsVerified(true);
      toast.success('✔ Verified badge added to your profile!');
    } catch { toast.error('Failed to request verification'); }
    finally { setVerifying(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put('/profiles/me', { ...form, awards, workExperience: workExp });

      if (avatarFile) {
        const fd = new FormData();
        fd.append('profileImage', avatarFile);
        const res = await API.post('/profiles/me/avatar', fd);
        setProfileImage(res.data.profileImage);
        setAvatarFile(null);
      }

      if (galleryFiles.length > 0) {
        const fd = new FormData();
        galleryFiles.forEach(f => fd.append('gallery', f));
        const res = await API.post('/profiles/me/gallery', fd);
        setGallery(res.data.gallery);
        setGalleryFiles([]);
      }

      if (videoFile) {
        const fd = new FormData();
        fd.append('videoReel', videoFile);
        const res = await API.post('/profiles/me/video', fd);
        setVideoReel(res.data.videoReel);
        setVideoFile(null);
      }

      if (resumeFile) {
        const fd = new FormData();
        fd.append('resume', resumeFile);
        const res = await API.post('/profiles/me/resume', fd);
        setResume(res.data.resume);
        setResumeFile(null);
      }

      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const completion = calcCompletion(form, profileImage, gallery, videoReel, resume);
  const isWriterOrDirector = ['writer', 'director'].includes(user?.role);

  return (
    <div className="edit-profile">
      <div className="ep-header">
        <h2>Edit Profile</h2>
        <button type="button" className="btn-secondary" onClick={() => setShowPreview(!showPreview)}>
          {showPreview ? '✏️ Back to Edit' : '👁️ Preview Profile'}
        </button>
      </div>

      {/* ── COMPLETION BAR ── */}
      <div className="completion-bar-wrap">
        <div className="completion-bar-header">
          <span>Profile Completion</span>
          <span className={`completion-pct ${completion === 100 ? 'complete' : ''}`}>{completion}%</span>
        </div>
        <div className="completion-bar-bg">
          <div
            className="completion-bar-fill"
            style={{ width: `${completion}%`, background: completion === 100 ? '#7ed321' : completion >= 60 ? '#f5a623' : '#e50914' }}
          />
        </div>
        {completion < 100 && <p className="completion-hint">Complete your profile to get more visibility</p>}
      </div>

      {/* ── PREVIEW MODE ── */}
      {showPreview && (
        <div className="preview-card">
          <div className="preview-hero">
            <img
              src={avatarFile ? URL.createObjectURL(avatarFile) : profileImage ? toBackendUrl(profileImage) : placeholderImage('Photo', 100, 100)}
              alt="preview"
              className="preview-avatar"
            />
            <div>
              <h3>{user?.name}</h3>
              <span className="role-badge">{user?.role}</span>
              <p>{form.nationality} {form.age ? `· ${form.age} yrs` : ''} {form.gender ? `· ${form.gender}` : ''}</p>
              <span className={`visibility-badge ${form.isPublic ? 'public' : 'private'}`}>
                {form.isPublic ? '🌐 Public' : '🔒 Private'}
              </span>
            </div>
          </div>
          {form.bio && <p className="preview-bio">{form.bio}</p>}
          {form.skills && <div className="preview-tags">{form.skills.split(',').map((s, i) => <span key={i} className="tag">{s.trim()}</span>)}</div>}
          {videoReel && <video src={toBackendUrl(videoReel)} controls className="preview-video" />}
          {resume && <a href={toBackendUrl(resume)} target="_blank" rel="noreferrer" className="btn-secondary" style={{ display: 'inline-block', marginTop: '10px' }}>📄 View Resume</a>}
          {gallery.length > 0 && (
            <div className="gallery-grid" style={{ marginTop: '16px' }}>
              {gallery.map((img, i) => <img key={i} src={toBackendUrl(img)} alt={`g-${i}`} />)}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* VERIFIED BADGE */}
        <section className="form-section">
          <h3>Verified Badge</h3>
          {isVerified ? (
            <div className="verify-status">
              <span className="verified-badge">✔ Verified</span>
              <p style={{ color: '#888', fontSize: '0.88rem', marginTop: '8px' }}>Your profile has a verified badge visible to everyone.</p>
            </div>
          ) : (
            <div className="verify-status">
              <p style={{ color: '#888', fontSize: '0.88rem', marginBottom: '12px' }}>Get a verified badge to stand out and build trust with casting directors.</p>
              <button type="button" className="btn-verify" onClick={handleRequestVerify} disabled={verifying}>
                {verifying ? 'Processing...' : '✔ Get Verified Badge'}
              </button>
            </div>
          )}
        </section>

        {/* PROFILE PHOTO */}
        <section className="form-section">
          <h3>Profile Photo</h3>
          <div className="avatar-upload">
            <img
              src={avatarFile ? URL.createObjectURL(avatarFile) : profileImage ? toBackendUrl(profileImage) : placeholderImage('Photo', 120, 120)}
              alt="avatar"
              className="avatar-preview"
            />
            <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} />
          </div>
        </section>

        {/* VISIBILITY TOGGLE */}
        <section className="form-section">
          <h3>Profile Visibility</h3>
          <label className="toggle-wrap">
            <div className={`toggle-switch ${form.isPublic ? 'on' : ''}`} onClick={() => setForm({ ...form, isPublic: !form.isPublic })}>
              <div className="toggle-knob" />
            </div>
            <div>
              <span className="toggle-label">{form.isPublic ? '🌐 Public' : '🔒 Private'}</span>
              <p className="toggle-desc">{form.isPublic ? 'Your profile is visible to everyone on Explore' : 'Your profile is hidden from Explore'}</p>
            </div>
          </label>
        </section>

        {/* BASIC INFO */}
        <section className="form-section">
          <h3>Basic Info</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} placeholder="Tell about yourself..." />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input name="age" type="number" value={form.age} onChange={handleChange} placeholder="Your age" />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nationality</label>
              <input name="nationality" value={form.nationality} onChange={handleChange} placeholder="e.g. Indian" />
            </div>
            <div className="form-group">
              <label>City</label>
              <input name="city" value={form.city} onChange={handleChange} placeholder="e.g. Mumbai" />
            </div>
            <div className="form-group">
              <label>Phone <span className="hint">(visible on your profile)</span></label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
            </div>
            <div className="form-group">
              <label>Height</label>
              <input name="height" value={form.height} onChange={handleChange} placeholder="e.g. 5'10&quot;" />
            </div>
            <div className="form-group">
              <label>Weight</label>
              <input name="weight" value={form.weight} onChange={handleChange} placeholder="e.g. 70 kg" />
            </div>
          </div>
        </section>

        {/* PROFESSIONAL INFO */}
        <section className="form-section">
          <h3>Professional Info</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Skills <span className="hint">(comma separated)</span></label>
              <input name="skills" value={form.skills} onChange={handleChange} placeholder="Acting, Dancing, Singing" />
            </div>
            <div className="form-group">
              <label>Languages <span className="hint">(comma separated)</span></label>
              <input name="languages" value={form.languages} onChange={handleChange} placeholder="English, Hindi, Tamil" />
            </div>
            <div className="form-group">
              <label>Experience</label>
              <textarea name="experience" value={form.experience} onChange={handleChange} rows={3} placeholder="Describe your experience..." />
            </div>
          </div>
        </section>

        {/* SOCIAL LINKS */}
        <section className="form-section">
          <h3>Social Links</h3>
          <div className="form-grid">
            {['instagram', 'twitter', 'facebook', 'imdb'].map((s) => (
              <div className="form-group" key={s}>
                <label>{s.charAt(0).toUpperCase() + s.slice(1)}</label>
                <input name={s} value={form.socialLinks[s]} onChange={handleSocialChange} placeholder={`${s} URL`} />
              </div>
            ))}
          </div>
        </section>

        {/* GALLERY */}
        <section className="form-section">
          <h3>Gallery Photos</h3>
          {gallery.length > 0 && (
            <div className="gallery-delete-grid">
              {gallery.map((img, i) => (
                <div key={i} className="gallery-delete-item">
                  <img src={toBackendUrl(img)} alt={`g-${i}`} />
                  <button type="button" className="gallery-delete-btn" onClick={() => handleDeleteGallery(img)}>✕</button>
                </div>
              ))}
            </div>
          )}
          <div className="form-group" style={{ marginTop: '14px' }}>
            <label>Add More Photos</label>
            <input type="file" accept="image/*" multiple onChange={(e) => setGalleryFiles(Array.from(e.target.files))} />
          </div>
          {galleryFiles.length > 0 && (
            <div className="gallery-grid" style={{ marginTop: '10px' }}>
              {galleryFiles.map((f, i) => <img key={i} src={URL.createObjectURL(f)} alt={`preview-${i}`} />)}
            </div>
          )}
        </section>

        {/* AWARDS */}
        <section className="form-section">
          <h3>🏆 Awards & Achievements</h3>
          {awards.map((a, i) => (
            <div key={i} className="timeline-entry">
              <div className="form-grid">
                <div className="form-group">
                  <label>Award Title</label>
                  <input placeholder="e.g. Best Actor Award" value={a.title} onChange={e => updateAward(i, 'title', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Year</label>
                  <input placeholder="e.g. 2023" value={a.year} onChange={e => updateAward(i, 'year', e.target.value)} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Description <span className="hint">(optional)</span></label>
                  <input placeholder="Brief description" value={a.description} onChange={e => updateAward(i, 'description', e.target.value)} />
                </div>
              </div>
              <button type="button" className="timeline-remove" onClick={() => removeAward(i)}>✕ Remove</button>
            </div>
          ))}
          <button type="button" className="timeline-add" onClick={addAward}>+ Add Award</button>
        </section>

        {/* WORK EXPERIENCE */}
        <section className="form-section">
          <h3>🎬 Work Experience</h3>
          {workExp.map((w, i) => (
            <div key={i} className="timeline-entry">
              <div className="form-grid">
                <div className="form-group">
                  <label>Project Title</label>
                  <input placeholder="e.g. Dangal" value={w.title} onChange={e => updateWork(i, 'title', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select value={w.type} onChange={e => updateWork(i, 'type', e.target.value)}>
                    <option value="film">Film</option>
                    <option value="series">Web Series</option>
                    <option value="show">TV Show</option>
                    <option value="ad">Advertisement</option>
                    <option value="theatre">Theatre</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Your Role</label>
                  <input placeholder="e.g. Lead Actor" value={w.role} onChange={e => updateWork(i, 'role', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Year</label>
                  <input placeholder="e.g. 2022" value={w.year} onChange={e => updateWork(i, 'year', e.target.value)} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Description <span className="hint">(optional)</span></label>
                  <input placeholder="Brief description" value={w.description} onChange={e => updateWork(i, 'description', e.target.value)} />
                </div>
              </div>
              <button type="button" className="timeline-remove" onClick={() => removeWork(i)}>✕ Remove</button>
            </div>
          ))}
          <button type="button" className="timeline-add" onClick={addWork}>+ Add Project</button>
        </section>

        {/* VIDEO REEL */}
        <section className="form-section">
          <h3>🎬 Video Showreel</h3>
          {videoReel && (
            <video src={toBackendUrl(videoReel)} controls className="video-preview" />
          )}
          <div className="form-group" style={{ marginTop: '12px' }}>
            <label>Upload Video <span className="hint">(mp4, mov — max 100MB)</span></label>
            <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files[0])} />
          </div>
          {videoFile && <p className="hint" style={{ marginTop: '6px' }}>Selected: {videoFile.name}</p>}
        </section>

        {/* RESUME — writers & directors only */}
        {isWriterOrDirector && (
          <section className="form-section">
            <h3>📄 Resume / CV</h3>
            {resume && (
              <a href={toBackendUrl(resume)} target="_blank" rel="noreferrer" className="resume-link">
                📄 View Current Resume
              </a>
            )}
            <div className="form-group" style={{ marginTop: '12px' }}>
              <label>Upload PDF <span className="hint">(max 5MB)</span></label>
              <input type="file" accept=".pdf" onChange={(e) => setResumeFile(e.target.files[0])} />
            </div>
            {resumeFile && <p className="hint" style={{ marginTop: '6px' }}>Selected: {resumeFile.name}</p>}
          </section>
        )}

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

export default EditProfile;
