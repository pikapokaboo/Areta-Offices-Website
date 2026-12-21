import { Link } from 'react-router';
import { Phone } from 'lucide-react';
import { useStore } from '../../services/store';

export default function CtaBand({
  title = 'We would love to show you our space in person.',
  text = 'Let one of our team show you around our premium spaces at The Octagon.',
}) {
  const phone = useStore((s) => s.content.contact.phone);
  return (
    <section className="cta-band">
      <div className="container cta-band__inner">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className="cta-band__actions">
          <Link to="/book-a-tour" className="btn btn--white">
            Book A Tour
          </Link>
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn--outline-white">
            <Phone size={18} /> {phone}
          </a>
        </div>
      </div>
    </section>
  );
}
