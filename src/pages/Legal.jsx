import PageHero from '../components/ui/PageHero';
import { useStore } from '../services/store';

// Placeholder: the full legal text will be migrated from the existing site.
export default function Legal({ kind }) {
  const contact = useStore((s) => s.content.contact);
  const title = kind === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions';
  return (
    <>
      <PageHero title={title} crumbs={[{ label: title }]} />
      <section className="section">
        <div className="container prose">
          <p className="lead">
            The full {title.toLowerCase()} for {contact.company} will be published here.
          </p>
          <p>
            For any questions in the meantime, email <a href={`mailto:${contact.email}`}>{contact.email}</a> or call {contact.phone}.
          </p>
        </div>
      </section>
    </>
  );
}
