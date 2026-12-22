// Central place for environment-driven settings.
// All secrets live in `.env.local` (git-ignored). See `.env.example`.
const env = import.meta.env;

/** Developer account. Credentials never live in the repo. */
export const devAccount = {
  email: (env.VITE_DEV_EMAIL || '').trim().toLowerCase(),
  password: env.VITE_DEV_PASSWORD || '',
  get enabled() {
    const allowed = env.DEV || env.VITE_ALLOW_DEV_LOGIN === 'true';
    return Boolean(allowed && this.email && this.password);
  },
};

/** Google reCAPTCHA v2 site key ("I'm not a robot" on public forms). Public by design. */
export const recaptchaSiteKey = env.VITE_RECAPTCHA_SITE_KEY || '';

export const emailjs = {
  publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '',
  serviceId: env.VITE_EMAILJS_SERVICE_ID || '',
  templates: {
    tour: env.VITE_EMAILJS_TOUR_TEMPLATE_ID || '',
    // Tour and reminder requests can share one "office" template (the free EmailJS plan
    // allows two templates): the website fills in the subject and wording for each.
    reminder: env.VITE_EMAILJS_REMINDER_TEMPLATE_ID || env.VITE_EMAILJS_TOUR_TEMPLATE_ID || '',
    available: env.VITE_EMAILJS_AVAILABLE_TEMPLATE_ID || '',
  },
  get enabled() {
    return Boolean(this.publicKey && this.serviceId);
  },
};

// Either the individual VITE_FIREBASE_* values, or the whole config object as JSON in
// VITE_FIREBASE_CONFIG (handy for a single GitHub Actions variable).
function parseJsonConfig(raw) {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    console.warn('VITE_FIREBASE_CONFIG is not valid JSON; ignoring it.');
    return {};
  }
}
const jsonConfig = parseJsonConfig(env.VITE_FIREBASE_CONFIG);

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || jsonConfig.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || jsonConfig.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID || jsonConfig.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || jsonConfig.storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || jsonConfig.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID || jsonConfig.appId,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

/**
 * 'demo'     = fake data stored in this browser (localStorage). Used by the public portfolio demo.
 * 'firebase' = real accounts and data in Firestore. Set VITE_DATA_MODE=firebase in .env.local.
 */
export const DATA_MODE = env.VITE_DATA_MODE === 'firebase' && firebaseConfigured ? 'firebase' : 'demo';
export const IS_FIREBASE = DATA_MODE === 'firebase';

/**
 * Demo mode only: load the real site's public content (text, photos, gallery, logos,
 * suites, rooms) read-only from Firestore, so the portfolio demo mirrors the live site.
 * Accounts, bookings and enquiries stay fake. Set VITE_LIVE_CONTENT=true.
 */
export const LIVE_CONTENT = DATA_MODE === 'demo' && env.VITE_LIVE_CONTENT === 'true' && firebaseConfigured;
