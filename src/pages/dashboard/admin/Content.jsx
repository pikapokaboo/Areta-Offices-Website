import { useState } from 'react';
import { Link } from 'react-router';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { updateContent, useStore } from '../../../services/store';
import { useToast } from '../../../context/ToastContext';

/** Lets a non-technical admin edit the website's text without touching code. */
export default function Content() {
  const content = useStore((s) => s.content);

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Website content</h1>
          <p className="muted">Edit the text on the public website. Changes appear as soon as you save.</p>
        </div>
        <Link to="/" target="_blank" className="btn btn--ghost">
          <ExternalLink size={16} /> View site
        </Link>
      </header>

      <Section title="Announcement bar" hint="The banner at the very top of every page." value={content.announcement} onSave={(v) => updateContent('announcement', v)}>
        {(v, set) => (
          <>
            <label className="switch">
              <input type="checkbox" checked={v.enabled} onChange={(e) => set({ ...v, enabled: e.target.checked })} />
              <span>{v.enabled ? 'Showing on the site' : 'Hidden'}</span>
            </label>
            <label className="field">
              <span>Message</span>
              <textarea rows={2} value={v.text} onChange={(e) => set({ ...v, text: e.target.value })} />
            </label>
          </>
        )}
      </Section>

      <Section title="Homepage banner" hint="The large headline on the homepage." value={content.hero} onSave={(v) => updateContent('hero', v)}>
        {(v, set) => (
          <>
            <label className="field">
              <span>Headline</span>
              <input value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} />
            </label>
            <label className="field">
              <span>Second line</span>
              <input value={v.subtitle} onChange={(e) => set({ ...v, subtitle: e.target.value })} />
            </label>
            <label className="field">
              <span>Tagline</span>
              <input value={v.tagline} onChange={(e) => set({ ...v, tagline: e.target.value })} />
            </label>
          </>
        )}
      </Section>

      <Section title="Homepage introduction" value={content.intro} onSave={(v) => updateContent('intro', v)}>
        {(v, set) => (
          <label className="field">
            <span>Paragraph</span>
            <textarea rows={4} value={v} onChange={(e) => set(e.target.value)} />
          </label>
        )}
      </Section>

      <Section title="Contact details" hint="Used in the footer, Book A Tour page and emails." value={content.contact} onSave={(v) => updateContent('contact', v)}>
        {(v, set) => {
          const f = (k, label, type = 'text') => (
            <label className="field">
              <span>{label}</span>
              <input type={type} value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.value })} />
            </label>
          );
          return (
            <div className="form__grid">
              {f('addressLine1', 'Address line 1')}
              {f('addressLine2', 'Address line 2')}
              {f('phone', 'Phone', 'tel')}
              {f('fax', 'Fax', 'tel')}
              {f('email', 'Email (receives tour requests)', 'email')}
              {f('hours', 'Office hours')}
              {f('company', 'Company name')}
              {f('mapQuery', 'Map search text')}
            </div>
          );
        }}
      </Section>

      <Section title="Pricing note" value={content.pricingNote} onSave={(v) => updateContent('pricingNote', v)}>
        {(v, set) => (
          <label className="field">
            <span>Shown on the Pricing &amp; Availability page</span>
            <input value={v} onChange={(e) => set(e.target.value)} />
          </label>
        )}
      </Section>

      <Section
        title="Meeting room guidelines"
        hint="Licensees must read and agree to these before they can book a meeting room."
        value={content.roomGuidelines}
        onSave={({ reask, ...v }) =>
          updateContent('roomGuidelines', {
            ...v,
            rules: v.rules.map((r) => r.trim()).filter(Boolean),
            version: reask ? new Date().toISOString() : v.version,
          })
        }
      >
        {(v, set) => (
          <>
            <label className="field">
              <span>Title</span>
              <input value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} />
            </label>
            <label className="field">
              <span>Introduction</span>
              <textarea rows={4} value={v.intro} onChange={(e) => set({ ...v, intro: e.target.value })} />
            </label>
            <label className="field">
              <span>Rules (one per line)</span>
              <textarea rows={7} value={v.rules.join('\n')} onChange={(e) => set({ ...v, rules: e.target.value.split('\n') })} />
            </label>
            <label className="field">
              <span>Closing line</span>
              <textarea rows={2} value={v.closing} onChange={(e) => set({ ...v, closing: e.target.value })} />
            </label>
            <label className="switch">
              <input type="checkbox" checked={!!v.reask} onChange={(e) => set({ ...v, reask: e.target.checked })} />
              <span>Ask all licensees to read and agree again after saving</span>
            </label>
          </>
        )}
      </Section>

      <Section title="Testimonials" value={content.testimonials} onSave={(v) => updateContent('testimonials', v)}>
        {(list, set) => (
          <>
            {list.map((t, i) => {
              const upd = (k) => (e) => set(list.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)));
              return (
                <div key={t.id} className="testimonial-editor">
                  <div className="row-between">
                    <strong>Testimonial {i + 1}</strong>
                    <button type="button" className="icon-btn text-danger" onClick={() => set(list.filter((_, j) => j !== i))} aria-label="Remove testimonial">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <label className="field">
                    <span>Quote</span>
                    <textarea rows={3} value={t.quote} onChange={upd('quote')} />
                  </label>
                  <div className="form__grid form__grid--3">
                    <label className="field">
                      <span>Name</span>
                      <input value={t.name} onChange={upd('name')} />
                    </label>
                    <label className="field">
                      <span>Role</span>
                      <input value={t.role} onChange={upd('role')} />
                    </label>
                    <label className="field">
                      <span>Company</span>
                      <input value={t.company} onChange={upd('company')} />
                    </label>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => set([...list, { id: `t-${Date.now()}`, quote: '', name: '', role: '', company: '' }])}
            >
              <Plus size={16} /> Add testimonial
            </button>
          </>
        )}
      </Section>
    </div>
  );
}

/** A card with its own draft state and Save / Discard buttons. */
function Section({ title, hint, value, onSave, children }) {
  const toast = useToast();
  const [draft, setDraft] = useState(value);
  const dirty = JSON.stringify(draft) !== JSON.stringify(value);

  const save = async (e) => {
    e.preventDefault();
    if (!(await onSave(draft))) return;
    toast(`${title} saved.`);
  };

  return (
    <form className="card form content-section" onSubmit={save}>
      <div>
        <h3>{title}</h3>
        {hint && <p className="muted small">{hint}</p>}
      </div>
      {children(draft, setDraft)}
      <div className="row-end">
        {dirty && (
          <button type="button" className="btn btn--text" onClick={() => setDraft(value)}>
            Discard
          </button>
        )}
        <button className="btn btn--primary" disabled={!dirty}>
          Save
        </button>
      </div>
    </form>
  );
}
