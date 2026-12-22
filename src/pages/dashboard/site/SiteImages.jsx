import { useState } from 'react';
import { Link } from 'react-router';
import { ExternalLink, ArrowDown, ArrowUp, ImagePlus, Info, RotateCcw, Trash2, Upload } from 'lucide-react';
import { updateSite, useStore } from '../../../services/store';
import { releaseImage, uploadImage } from '../../../services/media';
import { useToast } from '../../../context/ToastContext';
import { IMAGE_SLOTS } from '../../../data/seed';
import { IS_FIREBASE } from '../../../config';
import Img from '../../../components/ui/Img';
import SaveStatus from '../../../components/ui/SaveStatus';

// Demo uploads live in localStorage (about 5 MB), so they're compressed harder.
const PHOTO = IS_FIREBASE ? { maxSide: 1600, maxBytes: 700_000 } : { maxSide: 1200, maxBytes: 300_000 };
const LOGO = { maxSide: 600, maxBytes: 150_000 };

const newId = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** "lobby_area-2.jpg" -> "Lobby area 2" */
function captionFrom(fileName) {
  const base = fileName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return base ? base[0].toUpperCase() + base.slice(1) : 'Photo';
}

/** Opens the file picker. Must be called from a click handler. */
function pickFiles({ multiple = false } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = multiple;
    input.onchange = () => resolve([...(input.files ?? [])]);
    input.click();
  });
}

function move(list, index, by) {
  const next = [...list];
  const [item] = next.splice(index, 1);
  next.splice(index + by, 0, item);
  return next;
}

export default function SiteImages() {
  const [tab, setTab] = useState('pages');
  const site = useStore((s) => s.site);

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Website images</h1>
          <p className="muted">
            Swap photos on the public site, manage the gallery and licensee logos. There’s no Save button: every change is
            saved and goes live straight away.
          </p>
        </div>
        <div className="dash-page__actions">
          <SaveStatus />
          <Link to={tab === 'gallery' ? '/gallery' : '/'} target="_blank" className="btn btn--ghost">
            <ExternalLink size={16} /> View site
          </Link>
        </div>
      </header>

      <div className="segmented">
        <button className={tab === 'pages' ? 'active' : ''} onClick={() => setTab('pages')}>
          Page photos
        </button>
        <button className={tab === 'gallery' ? 'active' : ''} onClick={() => setTab('gallery')}>
          Gallery ({site.gallery.length})
        </button>
        <button className={tab === 'logos' ? 'active' : ''} onClick={() => setTab('logos')}>
          Licensee logos ({site.clients.length})
        </button>
      </div>

      {tab === 'pages' && <PagePhotos site={site} />}
      {tab === 'gallery' && <GalleryEditor site={site} />}
      {tab === 'logos' && <LogoEditor site={site} />}
    </div>
  );
}

// ── Page photos ──────────────────────────────────────────────────────────
function PagePhotos({ site }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);

  const replace = async (slot) => {
    const [file] = await pickFiles();
    if (!file) return;
    setBusy(slot.key);
    try {
      const src = await uploadImage(file, PHOTO);
      const old = site.images[slot.key];
      const images = { ...site.images, [slot.key]: src };
      if (await updateSite({ images })) {
        toast(`${slot.label} updated.`);
        releaseImage(old, { ...site, images });
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const reset = async (slot) => {
    const old = site.images[slot.key];
    const images = { ...site.images };
    delete images[slot.key];
    if (await updateSite({ images })) {
      toast(`${slot.label} set back to the original photo.`);
      releaseImage(old, { ...site, images });
    }
  };

  return (
    <div className="media-grid">
      {IMAGE_SLOTS.map((slot) => {
        const changed = Boolean(site.images[slot.key]);
        return (
          <div key={slot.key} className="media-card card">
            <div className="media-card__img">
              <Img src={site.images[slot.key] || slot.src} alt={slot.label} loading="lazy" />
              {changed && <span className="badge badge--green">Changed</span>}
            </div>
            <div className="media-card__body">
              <strong>{slot.label}</strong>
              <span className="muted small">{slot.where}</span>
            </div>
            <div className="media-card__actions">
              <button className="btn btn--ghost btn--sm" onClick={() => replace(slot)} disabled={busy === slot.key}>
                <Upload size={15} /> {busy === slot.key ? 'Uploading…' : 'Replace'}
              </button>
              {changed && (
                <button className="btn btn--text btn--sm" onClick={() => reset(slot)} title="Use the original photo">
                  <RotateCcw size={15} /> Original
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Gallery ──────────────────────────────────────────────────────────────
function GalleryEditor({ site }) {
  const toast = useToast();
  const [progress, setProgress] = useState('');
  const gallery = site.gallery;

  const save = (next) => updateSite({ gallery: next });

  const add = async () => {
    const files = await pickFiles({ multiple: true });
    if (!files.length) return;
    const added = [];
    try {
      for (const [i, file] of files.entries()) {
        setProgress(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : 'Uploading…');
        added.push({ id: newId('g'), src: await uploadImage(file, PHOTO), caption: captionFrom(file.name) });
      }
    } catch (err) {
      toast(err.message, 'error');
    }
    setProgress('');
    if (added.length && (await save([...gallery, ...added]))) {
      toast(`Added ${added.length} photo${added.length === 1 ? '' : 's'} to the gallery.`);
    }
  };

  const remove = async (item) => {
    if (!confirm(`Remove “${item.caption}” from the gallery?`)) return;
    const next = gallery.filter((g) => g.id !== item.id);
    if (await save(next)) {
      toast('Photo removed.');
      releaseImage(item.src, { ...site, gallery: next });
    }
  };

  const setCaption = (item, caption) => {
    if (caption.trim() === item.caption) return;
    save(gallery.map((g) => (g.id === item.id ? { ...g, caption: caption.trim() } : g)));
  };

  return (
    <>
      <div className="media-toolbar">
        <p className="notice">
          <Info size={18} />
          <span>Photos show on the Gallery page in this order. Admins can also pick any gallery photo for a meeting room.</span>
        </p>
        <button className="btn btn--primary" onClick={add} disabled={Boolean(progress)}>
          <ImagePlus size={18} /> {progress || 'Add photos'}
        </button>
      </div>

      {gallery.length === 0 ? (
        <div className="empty-state">
          <p>The gallery is empty. Add some photos to show on the Gallery page.</p>
        </div>
      ) : (
        <div className="media-grid">
          {gallery.map((g, i) => (
            <div key={g.id ?? g.src} className="media-card card">
              <div className="media-card__img">
                <Img src={g.src} alt={g.caption} loading="lazy" />
                <span className="media-card__num">{i + 1}</span>
              </div>
              <div className="media-card__body">
                <input
                  className="media-card__caption"
                  defaultValue={g.caption}
                  aria-label="Caption"
                  placeholder="Caption"
                  onBlur={(e) => setCaption(g, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
              </div>
              <div className="media-card__actions">
                <button className="icon-btn" onClick={() => save(move(gallery, i, -1))} disabled={i === 0} aria-label="Move earlier" title="Move earlier">
                  <ArrowUp size={16} />
                </button>
                <button className="icon-btn" onClick={() => save(move(gallery, i, 1))} disabled={i === gallery.length - 1} aria-label="Move later" title="Move later">
                  <ArrowDown size={16} />
                </button>
                <button className="icon-btn text-danger" onClick={() => remove(g)} aria-label="Remove" title="Remove">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

// ── Licensee logos ─────────────────────────────────────────────────────────
function LogoEditor({ site }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const clients = site.clients;

  const save = (next) => updateSite({ clients: next });

  const add = async () => {
    const [file] = await pickFiles();
    if (!file) return;
    setBusy('new');
    try {
      const logo = await uploadImage(file, LOGO);
      if (await save([...clients, { id: newId('c'), name: captionFrom(file.name), logo, url: '' }])) {
        toast('Logo added. Check the company name and add their website link.');
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const replace = async (c) => {
    const [file] = await pickFiles();
    if (!file) return;
    setBusy(c.id);
    try {
      const logo = await uploadImage(file, LOGO);
      const next = clients.map((x) => (x.id === c.id ? { ...x, logo } : x));
      if (await save(next)) releaseImage(c.logo, { ...site, clients: next });
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const remove = async (c) => {
    if (!confirm(`Remove the ${c.name} logo?`)) return;
    const next = clients.filter((x) => x.id !== c.id);
    if (await save(next)) {
      toast('Logo removed.');
      releaseImage(c.logo, { ...site, clients: next });
    }
  };

  const setField = (c, field, value) => {
    const v = value.trim();
    if (v === (c[field] ?? '')) return;
    save(clients.map((x) => (x.id === c.id ? { ...x, [field]: v } : x)));
  };

  return (
    <>
      <div className="media-toolbar">
        <p className="notice">
          <Info size={18} />
          <span>Shown in the scrolling “Our licensees” strip on the homepage. Each logo links to the company’s website.</span>
        </p>
        <button className="btn btn--primary" onClick={add} disabled={busy === 'new'}>
          <ImagePlus size={18} /> {busy === 'new' ? 'Uploading…' : 'Add logo'}
        </button>
      </div>

      <div className="card logo-list">
        {clients.length === 0 && <p className="muted center pad">No licensee logos yet.</p>}
        {clients.map((c, i) => (
          <div key={c.id ?? c.name} className="logo-row">
            <button className="logo-row__img" onClick={() => replace(c)} title="Replace logo" disabled={busy === c.id}>
              <Img src={c.logo} alt={c.name} />
              <span>{busy === c.id ? 'Uploading…' : 'Replace'}</span>
            </button>
            <label className="field">
              <span>Company</span>
              <input defaultValue={c.name} onBlur={(e) => setField(c, 'name', e.target.value)} />
            </label>
            <label className="field">
              <span>Website</span>
              <input type="url" defaultValue={c.url ?? ''} placeholder="https://" onBlur={(e) => setField(c, 'url', e.target.value)} />
            </label>
            <div className="logo-row__actions">
              <button className="icon-btn" onClick={() => save(move(clients, i, -1))} disabled={i === 0} aria-label="Move earlier" title="Move earlier">
                <ArrowUp size={16} />
              </button>
              <button className="icon-btn" onClick={() => save(move(clients, i, 1))} disabled={i === clients.length - 1} aria-label="Move later" title="Move later">
                <ArrowDown size={16} />
              </button>
              <button className="icon-btn text-danger" onClick={() => remove(c)} aria-label="Remove" title="Remove">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
