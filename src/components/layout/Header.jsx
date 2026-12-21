import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChevronDown, Menu, X } from 'lucide-react';
import { workstationTypes } from '../../data/seed';
import UserMenu from './UserMenu';
import { IMG } from '../../lib/assets';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => (document.body.style.overflow = '');
  }, [open]);

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
      <div className="container header__inner">
        <Link to="/" className="header__logo" aria-label="Areta Fitted Offices home">
          <img src={IMG + 'logo.png'} alt="Areta fitted offices" width="180" height="49" />
        </Link>

        <nav className={`nav ${open ? 'nav--open' : ''}`} aria-label="Main">
          <div className="nav__drawer-head">
            <img src={IMG + 'logo.png'} alt="" width="120" height="33" />
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={24} />
            </button>
          </div>
          <NavLink to="/" end className="nav__link">
            Home
          </NavLink>
          <NavLink to="/fitted-offices" className="nav__link">
            About us
          </NavLink>
          <div className="nav__dropdown">
            <NavLink to="/workstations" className="nav__link">
              Workstations <ChevronDown size={16} className="nav__chevron" />
            </NavLink>
            <div className="nav__menu">
              {workstationTypes.map((t) => (
                <Link key={t.id} to={`/workstations/${t.slug}`}>
                  {t.title}
                </Link>
              ))}
            </div>
          </div>
          <NavLink to="/gallery" className="nav__link">
            Gallery
          </NavLink>
          <NavLink to="/pricing-and-availability" className="nav__link">
            Pricing &amp; Availability
          </NavLink>
          <div className="nav__mobile-extra">
            <UserMenu mobile />
          </div>
        </nav>

        <div className="header__actions">
          <div className="header__user">
            <UserMenu />
          </div>
          <Link to="/book-a-tour" className="btn btn--primary header__cta">
            Book A Tour
          </Link>
          <button className="icon-btn header__burger" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && <div className="nav-backdrop" onClick={() => setOpen(false)} />}
    </header>
  );
}
