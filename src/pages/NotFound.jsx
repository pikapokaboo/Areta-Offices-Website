import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="auth">
      <div className="center">
        <p className="eyebrow">404</p>
        <h1 className="h2">We couldn't find that page.</h1>
        <p className="muted">It may have moved when we redesigned the site.</p>
        <Link to="/" className="btn btn--primary mt">
          Back to home
        </Link>
      </div>
    </section>
  );
}
