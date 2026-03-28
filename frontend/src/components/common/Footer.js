import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="hp-footer" style={{ marginTop: 'auto' }}>
    <div className="hp-footer-top">
      <div className="hp-footer-brand">
        <span className="hp-footer-logo">🎬 ActorPortal</span>
        <p>India's premier platform for entertainment industry professionals. Build your profile, showcase your talent, and get discovered.</p>
      </div>
      <div className="hp-footer-links">
        <div className="hp-footer-col">
          <h4>Platform</h4>
          <Link to="/explore">Explore Profiles</Link>
          <Link to="/agencies">Agencies</Link>
          <Link to="/casting">Casting Calls</Link>
          <Link to="/events">Events</Link>
          <Link to="/blog">Blog</Link>
        </div>
        <div className="hp-footer-col">
          <h4>Professionals</h4>
          <Link to="/register">Actors</Link>
          <Link to="/register">Models</Link>
          <Link to="/register">Directors</Link>
          <Link to="/register">Writers</Link>
        </div>
        <div className="hp-footer-col">
          <h4>Contact</h4>
          <span>support@actorportal.in</span>
          <span>+91 98765 43210</span>
          <span>Mumbai, India</span>
        </div>
      </div>
    </div>
    <div className="hp-footer-bottom">
      <span>© 2025 ActorPortal. All rights reserved.</span>
      <span>Made with ❤️ for Indian Cinema</span>
    </div>
  </footer>
);

export default Footer;
