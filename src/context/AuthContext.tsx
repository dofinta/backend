import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { AuthContext, type AuthContextValue } from './auth-context';
import { ensureUserProfile, setCurrentUserData, startFirestoreSync, stopFirestoreSync } from '../services/firestoreStore';
import type { AppUserProfile, UserRole } from '../types';

function errorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  const messages: Record<string, string> = {
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/missing-password': 'Enter your password.',
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/user-not-found': 'No account exists for that email.',
    'auth/wrong-password': 'The email or password is incorrect.',
    'auth/email-already-in-use': 'An account already exists for that email.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
    'auth/popup-blocked': 'Allow pop-ups in your browser to sign in with Google.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
  };
  return messages[code] ?? (error as { message?: string })?.message ?? 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<AppUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async (firebaseUser: FirebaseUser, displayName?: string) => {
    const userProfile = (await ensureUserProfile(firebaseUser, displayName)) as Partial<AppUserProfile>;
    const roleMap: Record<string, UserRole> = {
      administrator: 'administrator',
      hr_manager: 'hr_manager',
      department_manager: 'department_manager',
      employee: 'employee',
      admin: 'administrator',
      project_manager: 'hr_manager',
      linguist: 'employee',
      reviewer: 'employee',
    };
    const rawRole = String(userProfile.role || '').toLowerCase();
    const normalized: AppUserProfile = {
      ...userProfile,
      uid: firebaseUser.uid,
      id: firebaseUser.uid,
      name: userProfile.name || displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Workspace User',
      email: userProfile.email || firebaseUser.email || '',
      role: roleMap[rawRole] || 'administrator',
      avatarUrl: userProfile.avatarUrl ?? firebaseUser.photoURL ?? null,
      status: (userProfile.status as any) ?? 'active',
      lastActive: userProfile.lastActive ?? new Date().toISOString(),
      joinedAt: userProfile.joinedAt ?? new Date().toISOString().slice(0, 10),
      department: userProfile.department ?? '',
    };
    setProfile(normalized);
    setCurrentUserData(normalized);
    startFirestoreSync(firebaseUser.uid);
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      setError('');
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setCurrentUserData(null);
        stopFirestoreSync();
        setLoading(false);
        return;
      }
      setUser(firebaseUser);
      try {
        await loadProfile(firebaseUser);
      } catch (loadError) {
        setError(errorMessage(loadError));
        const fallback: AppUserProfile = {
          uid: firebaseUser.uid, id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Workspace User',
          email: firebaseUser.email ?? '', role: 'employee', avatarUrl: firebaseUser.photoURL ?? null,
          status: 'active', lastActive: new Date().toISOString(), joinedAt: new Date().toISOString().slice(0, 10), department: '',
        };
        setProfile(fallback);
        setCurrentUserData(fallback);
        startFirestoreSync(firebaseUser.uid);
      }
      setLoading(false);
    });
  }, [loadProfile]);

  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await action(); } catch (actionError) { setError(errorMessage(actionError)); } finally { setBusy(false); }
  }, []);

  const signInEmail = useCallback((email: string, password: string) => run(() => signInWithEmailAndPassword(auth, email.trim(), password).then(() => undefined)), [run]);
  const signUpEmail = useCallback((name: string, email: string, password: string) => run(async () => {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
    await loadProfile(credential.user, name.trim());
  }), [loadProfile, run]);
  const signInGoogle = useCallback(() => run(() => signInWithPopup(auth, googleProvider).then(() => undefined)), [run]);
  const signOut = useCallback(() => run(() => firebaseSignOut(auth)), [run]);
  const resetPassword = useCallback((email: string) => run(() => sendPasswordResetEmail(auth, email.trim())), [run]);

  const value = useMemo<AuthContextValue>(() => ({
    user, profile, role: profile?.role ?? 'employee', loading, busy, error,
    signInEmail, signUpEmail, signInGoogle, signOut, resetPassword, clearError: () => setError(''),
  }), [user, profile, loading, busy, error, signInEmail, signUpEmail, signInGoogle, signOut, resetPassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
