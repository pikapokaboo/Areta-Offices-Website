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

export const emailjs = {
  publicKey: env.VITE_EMAILJS_PUBLIC_KEY || '',
  serviceId: env.VITE_EMAILJS_SERVICE_ID || '',
  templates: {
    tour: env.VITE_EMAILJS_TOUR_TEMPLATE_ID || '',
    reminder: env.VITE_EMAILJS_REMINDER_TEMPLATE_ID || '',
    available: env.VITE_EMAILJS_AVAILABLE_TEMPLATE_ID || '',
  },
  get enabled() {
    return Boolean(this.publicKey && this.serviceId);
  },
};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

/**
 * 'demo'     = fake data stored in this browser (localStorage). Used by the public portfolio demo.
 * 'firebase' = real accounts and data in Firestore. Set VITE_DATA_MODE=firebase in .env.local.
 */
export const DATA_MODE = env.VITE_DATA_MODE === 'firebase' && firebaseConfigured ? 'firebase' : 'demo';
export const IS_FIREBASE = DATA_MODE === 'firebase';
