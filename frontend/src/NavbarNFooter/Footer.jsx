import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  { to: '/#about', label: 'About us' },
  { to: '/projects', label: 'Projects' },
  { to: '/teams', label: 'Team' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/contactus', label: 'Contact' },
];

function Footer() {
  const { pathname } = useLocation();
  return (
    <>
    {pathname !== '/contactus' && (
      <section className="wrap flex flex-col items-center py-28 text-center sm:py-40">
        <span data-spark className="dock mb-16" />
        <div data-quiet>
          <h2 className="title-xl">Come build with us</h2>
          <p className="lede mx-auto mt-7">Bring a question, a paper or a half-finished idea.</p>
        </div>
        <Link to="/contactus" className="btn mt-10">Contact RAID</Link>
      </section>
    )}
    <footer className="border-t border-steel/25 bg-ink/85">
      <div className="wrap flex flex-col justify-between gap-12 py-14 md:flex-row md:items-end">
        <div>
          <p className="font-head text-3xl font-bold tracking-tight">Realm of AI and Data</p>
          <p className="mt-2 text-mist">
            Write to us at <a href="mailto:raid@iitj.ac.in" className="text-link">raid@iitj.ac.in</a>
          </p>
          <p className="mt-8 text-sm text-mist">
            © {new Date().getFullYear()} RAID, IIT Jodhpur. All rights reserved.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-8 gap-y-1">
          {links.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className="inline-block py-2 text-mist transition-colors hover:text-core">{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
    </>
  );
}

export default Footer;
