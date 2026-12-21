import { Link } from 'react-router';
import { Mail, MapPin, Phone, Printer, Star } from 'lucide-react';
import { IMG } from '../../lib/assets';

// Lucide v1 dropped brand icons, so LinkedIn is inlined.
const Linkedin = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
  </svg>
);
import { useStore } from '../../services/store';
import { workstationTypes } from '../../data/seed';

export default function Footer() {
  const { contact, social } = useStore((s) => s.content);

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <img src={IMG + 'logo-white.png'} alt="Areta fitted offices" width="160" height="55" />
          <p>Fitted private office suites in the heart of Singapore's CBD, directly above Telok Ayer MRT.</p>
          <div className="footer__social">
            <a href={social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={18} />
            </a>
            <a href={social.yelp} target="_blank" rel="noreferrer" aria-label="Yelp reviews">
              <Star size={18} />
            </a>
          </div>
        </div>

        <div>
          <h4>Navigation</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/fitted-offices">About us</Link></li>
            <li><Link to="/workstations">Workstations</Link></li>
            <li><Link to="/gallery">Gallery</Link></li>
            <li><Link to="/pricing-and-availability">Pricing &amp; Availability</Link></li>
            <li><Link to="/book-a-tour">Book A Tour</Link></li>
          </ul>
        </div>

        <div>
          <h4>Our Workspaces</h4>
          <ul>
            {workstationTypes.map((t) => (
              <li key={t.id}>
                <Link to={`/workstations/${t.slug}`}>{t.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Contact Details</h4>
          <ul className="footer__contact">
            <li>
              <MapPin size={16} />
              <span>
                {contact.addressLine1}
                <br />
                {contact.addressLine2}
              </span>
            </li>
            <li>
              <Phone size={16} />
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
            </li>
            <li>
              <Printer size={16} />
              <span>Fax {contact.fax}</span>
            </li>
            <li>
              <Mail size={16} />
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>Copyright © {new Date().getFullYear()} {contact.company}</span>
          <span>
            <Link to="/privacy-policy">Privacy Policy</Link> · <Link to="/terms-and-conditions">Terms and Conditions</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
