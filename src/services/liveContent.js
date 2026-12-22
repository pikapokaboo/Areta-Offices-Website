// Read-only copy of the real site's public content, for the portfolio demo.
// Uses Firestore Lite (one-off reads, no realtime listeners, no auth) and is only
// loaded when LIVE_CONTENT is on, so the plain demo never downloads Firebase.
// Only publicly readable data is fetched: firestore.rules allow anyone to read it.
import { firebaseConfig } from '../config';
import { content as defaultContent, defaultSite, bookingSettings as defaultSettings } from '../data/seed';

let dbPromise = null;
function lite() {
  dbPromise ??= Promise.all([import('firebase/app'), import('firebase/firestore/lite')]).then(([app, fs]) => {
    const instance = app.initializeApp(firebaseConfig, 'live-content');
    return { fs, db: fs.getFirestore(instance) };
  });
  return dbPromise;
}

const plain = (snap) => {
  const out = { id: snap.id };
  for (const [k, v] of Object.entries(snap.data())) out[k] = typeof v?.toDate === 'function' ? v.toDate().toISOString() : v;
  return out;
};

/** Returns a partial state with whatever public content the live site has. */
export async function fetchLiveContent() {
  const { fs, db } = await lite();
  const [content, site, booking, suites, rooms] = await Promise.all([
    fs.getDoc(fs.doc(db, 'settings', 'content')),
    fs.getDoc(fs.doc(db, 'settings', 'site')),
    fs.getDoc(fs.doc(db, 'settings', 'booking')),
    fs.getDocs(fs.collection(db, 'suites')),
    fs.getDocs(fs.collection(db, 'rooms')),
  ]);
  // An empty (not yet set up) database leaves the demo content as it is.
  if (!content.exists()) return null;

  const patch = { content: { ...defaultContent, ...content.data() } };
  if (site.exists()) patch.site = { ...defaultSite(), ...site.data() };
  if (booking.exists()) patch.bookingSettings = { ...defaultSettings, ...booking.data() };
  if (!suites.empty) {
    patch.suites = suites.docs.map(plain).sort((a, b) => a.number.localeCompare(b.number));
    patch.suitesUpdatedAt = patch.suites.map((s) => s.updatedAt).filter(Boolean).sort().pop() ?? null;
  }
  if (!rooms.empty) patch.rooms = rooms.docs.map(plain).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return patch;
}

/** Image uploaded on the live site (stored as a "media" document). */
export async function fetchLiveMedia(id) {
  const { fs, db } = await lite();
  const snap = await fs.getDoc(fs.doc(db, 'media', id));
  return snap.exists() ? snap.data().data : null;
}
