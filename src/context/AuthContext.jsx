import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as auth from '../services/auth';
import { useStore } from '../services/store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const users = useStore((s) => s.users);
  const [sessionId, setSessionId] = useState(auth.getSessionUserId);
  // Dev-only: preview the site as another role without signing out.
  const [previewRole, setPreviewRole] = useState(null);

  const realUser = useMemo(() => auth.resolveUser(sessionId, users), [sessionId, users]);

  const user = useMemo(() => {
    if (!realUser || realUser.role !== 'dev' || !previewRole) return realUser;
    if (previewRole === 'visitor') return null;
    return { ...realUser, role: previewRole };
  }, [realUser, previewRole]);

  const signIn = useCallback(async (email, password) => {
    const u = await auth.signIn(email, password);
    setSessionId(u.id);
    return u;
  }, []);

  const register = useCallback(async (data) => {
    const u = await auth.register(data);
    setSessionId(u.id);
    return u;
  }, []);

  const signOut = useCallback(() => {
    auth.signOut();
    setPreviewRole(null);
    setSessionId(null);
  }, []);

  const value = useMemo(
    () => ({ user, realUser, isDev: realUser?.role === 'dev', previewRole, setPreviewRole, signIn, register, signOut }),
    [user, realUser, previewRole, signIn, register, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
