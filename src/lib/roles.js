// Role hierarchy: each role can do everything the roles before it can.
//   user:   a signed-up account. Sees the same site as a visitor.
//   tenant: can book meeting rooms.
//   admin:  manages users, bookings, suites, rooms and site content.
//   dev:    admin + Dev Tools. Only exists via local env config, never stored in data.
export const ROLES = ['user', 'tenant', 'admin', 'dev'];

export const ROLE_LABELS = {
  visitor: 'Visitor',
  user: 'Standard',
  tenant: 'Tenant',
  admin: 'Admin',
  dev: 'Developer',
};

export function hasRole(user, minRole) {
  if (!user) return false;
  return ROLES.indexOf(user.role) >= ROLES.indexOf(minRole);
}
