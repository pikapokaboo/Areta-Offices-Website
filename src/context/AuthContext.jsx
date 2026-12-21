import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as auth from '../services/auth';
import { useStore } from '../services/store';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const users = useStore((s) => s.users);
  const sessionId = useStore((s) => s.sessionId);
  const authReady = useStore((s) => s.authReady);
  // Dev-only: preview the site as another role without signing out.
  const [previewRole, setPreviewRole] = useState(null);

  const realUser = useMemo(() => auth.resolveUser(sessionId, users), [sessionId, users]);

  const user = useMemo(() => {
    if (!realUser || realUser.role !== 'dev' || !previewRole) return realUser;
    if (previewRole === 'visitor') return null;
    return { ...realUser, role: previewRole };
  }, [realUser, previewRole]);

  const signOut = useCallback(async () => {
    setPreviewRole(null);
    await auth.signOut();
  }, []);

  const value = useMemo(
    () => ({
      user,
      realUser,
      authReady,
      isDev: realUser?.role === 'dev',
      previewRole,
      setPreviewRole,
      signIn: auth.signIn,
      register: auth.register,
      signInWithGoogle: auth.signInWithGoogle,
      resetPassword: auth.resetPassword,
      signOut,
    }),
    [user, realUser, authReady, previewRole, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
