import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import './Navbar.css';

const links = [
  { to: '/', label: 'Home' },
  { to: '/projects', label: 'Projects' },
  { to: '/teams', label: 'Team' },
  { to: '/Alumni', label: 'Alumni' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/blogs', label: 'Blogs' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && setIsOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const items = (
    <>
      {links.map(({ to, label }) => (
        <NavLink key={to} to={to} end={to === '/'} className="nav-link" onClick={() => setIsOpen(false)}>
          {label}
        </NavLink>
      ))}
      <Link to="/contactus" className="btn btn-quiet nav-cta" onClick={() => setIsOpen(false)}>Contact</Link>
    </>
  );

  return (
    <nav className={`raid-nav${scrolled ? ' scrolled' : ''}${isOpen ? ' open' : ''}`} aria-label="Main">
      <div className="nav-inner">
        <Link to="/" className="nav-logo" onClick={() => setIsOpen(false)}>
          <svg viewBox="-12 -12 24 24" width="26" height="26" aria-hidden="true">
            <path d="M0-11L11 0L0 11L-11 0Z" fill="#071019" stroke="#ffd3a1" strokeWidth="1.4" />
            <path d="M0-6L6 0L0 6L-6 0Z" fill="#2fe0f5" />
          </svg>
          RAID
        </Link>
        <div className="nav-links" data-quiet>{items}</div>
        <button
          type="button"
          className="nav-toggle"
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="nav-mobile"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span /><span />
        </button>
      </div>
      <span className="nav-progress" aria-hidden="true" />
      {isOpen && <div id="nav-mobile" className="nav-mobile">{items}</div>}
    </nav>
  );
};

export default Navbar;
