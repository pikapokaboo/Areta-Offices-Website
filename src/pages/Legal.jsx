import PageHero from '../components/ui/PageHero';
import { useStore } from '../services/store';
import { privacyPolicy, termsAndConditions } from '../data/legal';

// Splits a paragraph on "{email}" and swaps in a mailto link.
function Paragraph({ text, email }) {
  const parts = text.split('{email}');
  return (
    <p>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <a href={`mailto:${email}`}>{email}</a>}
        </span>
      ))}
    </p>
  );
}

export default function Legal({ kind }) {
  const contact = useStore((s) => s.content.contact);
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms and Conditions';
  const doc = isPrivacy ? privacyPolicy : termsAndConditions;

  return (
    <>
      <PageHero title={title} crumbs={[{ label: title }]} />
      <section className="section">
        <div className="container prose legal">
          {doc.intro.map((t, i) => (
            <Paragraph key={i} text={t} email={contact.email} />
          ))}
          {doc.sections.map((s) => (
            <div key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((t, i) => (
                <Paragraph key={i} text={t} email={contact.email} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
