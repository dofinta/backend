import type { User as FirebaseUser } from 'firebase/auth';
import { createContext } from 'react';
import type { AppUserProfile, UserRole } from '../types';

export interface AuthContextValue {
  user: FirebaseUser | null;
  profile: AppUserProfile | null;
  role: UserRole;
  loading: boolean;
  busy: boolean;
  error: string;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
