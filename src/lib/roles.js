// Roles and what each one is allowed to do.
//   user:   a signed-up account. Sees the same site as a visitor.
//   licensee: can book meeting rooms.
//   admin:  runs everything: bookings, users, suites, rooms, enquiries, and the website
//           (text, photos, gallery, logos).
//   dev:    website maintenance and testing, below admin: website text and images,
//           plus Dev Tools and "preview as role". Can book rooms (to test booking) but
//           can't see or manage other people's data. Hidden from admins' user list.
// The same split is enforced server-side in firestore.rules.
export const ROLES = ['user', 'tenant', 'admin', 'dev'];

export const ROLE_LABELS = {
  visitor: 'Visitor',
  user: 'Standard',
  tenant: 'Licensee', // shown as "Licensee"; the stored role stays 'tenant'
  admin: 'Admin',
  dev: 'Developer',
};

const PERMISSIONS = {
  book: ['tenant', 'admin', 'dev'], // book meeting rooms
  manage: ['admin'], // bookings, users, suites, rooms, enquiries
  editContent: ['admin', 'dev'], // website text
  editMedia: ['admin', 'dev'], // website images, gallery, licensee logos
  devTools: ['dev'], // dev tools, preview as role
};

export const PERMISSION_LABELS = {
  book: 'Licensee',
  manage: 'Admin',
  editContent: 'Admin',
  editMedia: 'Admin',
  devTools: 'Developer',
};

export function can(user, permission) {
  return Boolean(user && PERMISSIONS[permission]?.includes(user.role));
}
