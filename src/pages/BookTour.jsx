import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Bus, CircleCheck, Clock, Mail, MapPin, Phone, Printer, TrainFront } from 'lucide-react';
import { addEnquiry, useStore } from '../services/store';
import { sendEmail } from '../services/email';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHero from '../components/ui/PageHero';
import Captcha, { captchaEnabled } from '../components/ui/Captcha';
import { useBotGuard } from '../lib/botGuard';

export default function BookTour() {
  const contact = useStore((s) => s.content.contact);
  const suites = useStore((s) => s.suites);
  const { user } = useAuth();
  const toast = useToast();
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    suite: params.get('suite') ?? '',
    preferredDate: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [captcha, setCaptcha] = useState(null);
  const captchaRef = useRef(null);
  const guard = useBotGuard();
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const available = suites.filter((s) => s.status === 'Available');

  const submit = async (e) => {
    e.preventDefault();
    if (guard.looksLikeBot()) {
      setDone(true); // pretend it worked; send nothing
      return;
    }
    if (captchaEnabled && !captcha) {
      toast('Please tick "I\'m not a robot" first.', 'error');
      return;
    }
    setBusy(true);
    try {
      // Save first: the request lands in the admin Enquiries inbox even if the email fails.
      await addEnquiry({ kind: 'tour', ...form });
      await sendEmail('tour', {
        to_email: contact.email,
        subject: `New tour request from ${form.name}`,
        heading: 'New tour request',
        intro: 'Someone has asked for a tour on the website.',
        suite_label: 'Preferred suite',
        extra_label: 'Preferred date',
        extra_value: form.preferredDate || 'Flexible',
        note: 'Reply to this email to answer them directly.',
        from_name: form.name,
        reply_to: form.email,
        phone: form.phone,
        suite: form.suite || 'Not specified',
        preferred_date: form.preferredDate || 'Flexible',
        message: form.message,
        'g-recaptcha-response': captcha ?? '',
      }).catch((err) => console.warn('[email] tour notification failed; the request is saved in Enquiries.', err));
      setDone(true);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      captchaRef.current?.reset();
      setBusy(false);
    }
  };

  return (
    <>
      <PageHero
        title="Book A Tour"
        subtitle="Ask everything about our premium spaces. We'd love to show you around."
        slot="tourBanner"
        crumbs={[{ label: 'Book A Tour' }]}
      />
      <section className="section">
        <div className="container tour">
          <aside className="tour__info">
            <div className="card">
              <h3>Visit us</h3>
              <ul className="contact-list">
                <li>
                  <MapPin size={20} />
                  <span>
                    {contact.addressLine1}
                    <br />
                    {contact.addressLine2}
                  </span>
                </li>
                <li>
                  <Clock size={20} />
                  <span>
                    <strong>Sales &amp; enquiries</strong>
                    <br />
                    {contact.hours}
                  </span>
                </li>
                <li>
                  <Phone size={20} />
                  <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
                </li>
                <li>
                  <Printer size={20} />
                  <span>Fax {contact.fax}</span>
                </li>
                <li>
                  <Mail size={20} />
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              </ul>
              <h4 className="mt">Getting here</h4>
              <ul className="transport transport--small">
                <li>
                  <Bus size={18} /> 1 min walk from the nearest bus stop
                </li>
                <li>
                  <TrainFront size={18} /> 3 min walk from Telok Ayer MRT
                </li>
                <li>
                  <TrainFront size={18} /> 5 min walk from Raffles Place MRT
                </li>
              </ul>
            </div>
          </aside>

          <div className="card tour__form">
            {done ? (
              <div className="success">
                <CircleCheck size={56} />
                <h2>Thank you, {form.name.split(' ')[0]}!</h2>
                <p>
                  Your request has been sent. Our team will get back to you at <strong>{form.email}</strong> within one business
                  day.
                </p>
                <Link to="/pricing-and-availability" className="btn btn--ghost">
                  Browse available suites
                </Link>
              </div>
            ) : (
              <form onSubmit={submit} className="form">
                <input {...guard.trapField} />
                <h2 className="h3">Request a tour</h2>
                <p className="muted">Fill in your details and we'll arrange a time that suits you.</p>
                <div className="form__row">
                  <label className="field">
                    <span>Full name *</span>
                    <input required value={form.name} onChange={set('name')} autoComplete="name" />
                  </label>
                  <label className="field">
                    <span>Phone number *</span>
                    <input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+65" />
                  </label>
                </div>
                <label className="field">
                  <span>Email address *</span>
                  <input required type="email" value={form.email} onChange={set('email')} autoComplete="email" />
                </label>
                <div className="form__row">
                  <label className="field">
                    <span>Suite of interest</span>
                    <select value={form.suite} onChange={set('suite')}>
                      <option value="">Not sure yet</option>
                      {available.map((s) => (
                        <option key={s.id} value={s.number}>
                          Suite {s.number} · {s.type} · {s.capacity} workstations
                        </option>
                      ))}
                      {form.suite && !available.some((s) => s.number === form.suite) && <option value={form.suite}>Suite {form.suite}</option>}
                    </select>
                  </label>
                  <label className="field">
                    <span>Preferred date</span>
                    <input type="date" value={form.preferredDate} onChange={set('preferredDate')} min={new Date().toISOString().slice(0, 10)} />
                  </label>
                </div>
                <label className="field">
                  <span>Comments *</span>
                  <textarea required rows={5} value={form.message} onChange={set('message')} placeholder="Tell us about your team size, move-in date, or any questions." />
                </label>
                <Captcha ref={captchaRef} onChange={setCaptcha} />
                <p className="form-consent">
                  By sending this, you agree to us using your details to reply to you, as described in our{" "}
                  <Link to="/privacy-policy" target="_blank">Privacy Policy</Link>.
                </p>
                <button className="btn btn--primary btn--lg btn--block" disabled={busy}>
                  {busy ? 'Sending…' : 'Send request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
