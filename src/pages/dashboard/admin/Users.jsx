import { useMemo, useState } from 'react';
import { Pencil, Search } from 'lucide-react';
import { updateUser, useStore } from '../../../services/store';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { ROLE_LABELS } from '../../../lib/roles';
import { formatDate } from '../../../lib/format';
import Avatar from '../../../components/ui/Avatar';
import Modal from '../../../components/ui/Modal';

// 'dev' is never assignable from the UI: it is set in the Firebase console. Developer
// accounts (website maintenance/testing) are hidden from this list entirely; with
// Firebase, firestore.rules doesn't even let admins read them.
const ASSIGNABLE = ['user', 'tenant', 'admin'];

export default function Users() {
  const allUsers = useStore((s) => s.users);
  const users = useMemo(() => allUsers.filter((u) => u.role !== 'dev'), [allUsers]);
  const suites = useStore((s) => s.suites);
  const { user: me } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => roleFilter === 'all' || u.role === roleFilter)
      .filter((u) => !q || [u.name, u.email, u.company, u.suite].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => ASSIGNABLE.indexOf(b.role) - ASSIGNABLE.indexOf(a.role) || a.name.localeCompare(b.name));
  }, [users, query, roleFilter]);

  const counts = useMemo(() => Object.fromEntries(ASSIGNABLE.map((r) => [r, users.filter((u) => u.role === r).length])), [users]);

  const changeRole = async (u, role) => {
    if (!(await updateUser(u.id, { role }))) return;
    toast(`${u.name} is now ${role === 'admin' ? 'an' : 'a'} ${ROLE_LABELS[role].toLowerCase()} account.`);
  };

  return (
    <div className="dash-page">
      <header className="dash-page__head">
        <div>
          <h1>Users &amp; roles</h1>
          <p className="muted">
            Make someone a <strong>Licensee</strong> to let them book meeting rooms, or an <strong>Admin</strong> to let them manage
            the site.
          </p>
        </div>
      </header>

      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search name, email, company or suite" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="segmented">
          <button className={roleFilter === 'all' ? 'active' : ''} onClick={() => setRoleFilter('all')}>
            All ({users.length})
          </button>
          {ASSIGNABLE.map((r) => (
            <button key={r} className={roleFilter === r ? 'active' : ''} onClick={() => setRoleFilter(r)}>
              {ROLE_LABELS[r]} ({counts[r]})
            </button>
          ))}
        </div>
      </div>

      <div className="table-card">
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Company / suite</th>
              <th>Joined</th>
              <th>Role</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const isMe = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <Avatar name={u.name} />
                      <div>
                        <strong>
                          {u.name} {isMe && <span className="muted small">(you)</span>}
                        </strong>
                        <span>{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td data-label="Company">
                    {u.company || <span className="muted">-</span>}
                    {u.suite && <span className="muted"> · Suite {u.suite}</span>}
                  </td>
                  <td data-label="Joined" className="muted">
                    {formatDate(u.createdAt)}
                  </td>
                  <td data-label="Role">
                    <select
                      className={`role-select role-select--${u.role}`}
                      value={u.role}
                      disabled={isMe}
                      title={isMe ? "You can't change your own role" : undefined}
                      onChange={(e) => changeRole(u, e.target.value)}
                    >
                      {ASSIGNABLE.map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="right">
                    <button className="icon-btn" onClick={() => setEditing(u)} aria-label={`Edit ${u.name}`}>
                      <Pencil size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="muted center pad">No users found.</p>}
      </div>

      {editing && <EditUser user={editing} suites={suites} onClose={() => setEditing(null)} />}
    </div>
  );
}

function EditUser({ user, suites, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, company: user.company ?? '', suite: user.suite ?? '' });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    if (!(await updateUser(user.id, form))) return;
    toast('User updated.');
    onClose();
  };

  return (
    <Modal title={`Edit ${user.name}`} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label className="field">
          <span>Name</span>
          <input required value={form.name} onChange={set('name')} />
        </label>
        <label className="field">
          <span>Company</span>
          <input value={form.company} onChange={set('company')} />
        </label>
        <label className="field">
          <span>Suite</span>
          <select value={form.suite} onChange={set('suite')}>
            <option value="">None</option>
            {suites.map((s) => (
              <option key={s.id} value={s.number}>
                Suite {s.number} ({s.status})
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn--primary btn--block">Save changes</button>
      </form>
    </Modal>
  );
}
