import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type { UserProfile } from '../types';
import { isBootstrappedAdminEmail } from '../utils/formatters';
import { ensureDefaultPackagesSeededOnce } from '../services/firestoreService';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<UserProfile>;
  loginWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  registerWithEmail: (params: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const inFlightProfileEnsures = new Map<string, Promise<UserProfile>>();

async function ensureUserProfile(
  firebaseUser: User,
  fallbackName?: string,
  fallbackPhone?: string
): Promise<UserProfile> {
  const existingPromise = inFlightProfileEnsures.get(firebaseUser.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = (async (): Promise<UserProfile> => {
    const path = `users/${firebaseUser.uid}`;
    const ref = doc(db, 'users', firebaseUser.uid);
    try {
      const isBootstrapped =
        isBootstrappedAdminEmail(firebaseUser.email) && firebaseUser.emailVerified;

      const snap = await getDoc(ref);
      if (snap.exists()) {
        const existing = snap.data() as UserProfile;
        if (isBootstrapped && existing.role !== 'admin') {
          try {
            await updateDoc(ref, { role: 'admin', updatedAt: serverTimestamp() });
            return { ...existing, role: 'admin' };
          } catch {
            return { ...existing, role: 'admin' };
          }
        }
        return existing;
      }

      const newProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
        uid: firebaseUser.uid,
        name: (
          fallbackName ||
          firebaseUser.displayName ||
          firebaseUser.email?.split('@')[0] ||
          'Client'
        ).slice(0, 120),
        email: (firebaseUser.email || '').slice(0, 160),
        phone: (fallbackPhone || firebaseUser.phoneNumber || '').slice(0, 30),
        address: '',
        role: isBootstrapped ? 'admin' : 'client',
        status: 'active',
      };

      if (firebaseUser.emailVerified) {
        try {
          await setDoc(ref, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (writeErr) {
          // If another concurrent session/tab just created the profile, read and return it cleanly
          const retrySnap = await getDoc(ref).catch(() => null);
          if (retrySnap?.exists()) {
            return retrySnap.data() as UserProfile;
          }
          throw writeErr;
        }
      }

      return newProfile;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      inFlightProfileEnsures.delete(firebaseUser.uid);
    }
  })();

  inFlightProfileEnsures.set(firebaseUser.uid, run);
  return run;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (firebaseUser: User) => {
    try {
      const p = await ensureUserProfile(firebaseUser);
      setProfile(p);
      const isUserAdmin =
        p.role === 'admin' ||
        (isBootstrappedAdminEmail(firebaseUser.email) && firebaseUser.emailVerified);
      if (isUserAdmin && firebaseUser.emailVerified) {
        void ensureDefaultPackagesSeededOnce();
      }
    } catch {
      // Fallback non-privileged local shape if email is not verified yet
      setProfile({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Client',
        email: firebaseUser.email || '',
        phone: firebaseUser.phoneNumber || '',
        address: '',
        role:
          isBootstrappedAdminEmail(firebaseUser.email) && firebaseUser.emailVerified
            ? 'admin'
            : 'client',
        status: 'active',
      });
    }
  };

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfile(firebaseUser);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<UserProfile> => {
    const cred = await signInWithPopup(auth, googleProvider);
    const p = await ensureUserProfile(cred.user);
    setUser(cred.user);
    setProfile(p);
    if (
      (p.role === 'admin' || isBootstrappedAdminEmail(cred.user.email)) &&
      cred.user.emailVerified
    ) {
      void ensureDefaultPackagesSeededOnce();
    }
    return p;
  };

  const loginWithEmail = async (email: string, password: string): Promise<UserProfile | null> => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const p = await ensureUserProfile(cred.user);
    setUser(cred.user);
    setProfile(p);
    if (
      (p.role === 'admin' || isBootstrappedAdminEmail(cred.user.email)) &&
      cred.user.emailVerified
    ) {
      void ensureDefaultPackagesSeededOnce();
    }
    return p;
  };

  const registerWithEmail = async ({
    name,
    email,
    phone,
    password,
  }: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // verification send error should not block UI guidance
    }
    const localProfile: UserProfile = {
      uid: cred.user.uid,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 160),
      phone: phone.trim().slice(0, 30),
      address: '',
      role: 'client',
      status: 'active',
    };
    setUser(cred.user);
    setProfile(localProfile);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser(auth.currentUser);
      await loadProfile(auth.currentUser);
    }
  };

  const isAdmin = Boolean(
    (profile?.role === 'admin' && user?.emailVerified) ||
      (isBootstrappedAdminEmail(user?.email) && user?.emailVerified)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        loading,
        isAdmin,
        signInWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        resendVerificationEmail,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
