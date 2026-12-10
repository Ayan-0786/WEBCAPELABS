import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { APP_CONFIG, VALIDATION_LIMITS } from '../lib/config';
import { auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';
import { normalizePhoneNumber, sanitizeText } from '../lib/validation';
import { OperationType, type UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  profileLoading: boolean;
  isAdmin: boolean;
  hasPhoneNumber: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  savePhoneNumber: (rawPhone: string, displayName?: string) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setIsAdminDoc(false);
        setProfileLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  // Load/bootstrap user profile & check admin record whenever authenticated user changes
  useEffect(() => {
    if (!authReady || !user) return;

    const uid = user.uid;
    const email = (user.email || '').toLowerCase();
    const userDocRef = doc(db, 'users', uid);
    setProfileLoading(true);

    let active = true;

    async function checkAdminStatus() {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        if (active) {
          setIsAdminDoc(adminSnap.exists());
        }
      } catch {
        // Non-admins or missing doc safely resolves to false
        if (active) setIsAdminDoc(false);
      }
    }

    async function ensureUserProfile() {
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists() && user) {
          const isBootstrappedAdmin = APP_CONFIG.adminEmails.includes(email);
          const safeName = sanitizeText(
            user.displayName || email.split('@')[0] || 'Client',
            VALIDATION_LIMITS.displayNameMax,
          );
          await setDoc(userDocRef, {
            uid,
            email: user.email || '',
            displayName: safeName || 'Client',
            phoneNumber: '',
            role: isBootstrappedAdmin ? 'admin' : 'client',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        if (active) {
          setAuthError('Unable to initialize your account profile. Please sign in again.');
        }
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        } catch {
          // Error logged in structured JSON format
        }
      }
    }

    void checkAdminStatus();
    void ensureUserProfile();

    const unsubscribe = onSnapshot(
      userDocRef,
      (snap) => {
        if (!active) return;
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      },
      (err) => {
        if (!active) return;
        setProfileLoading(false);
        try {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        } catch {
          // Structured error logged
        }
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed. Please try again.',
      );
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  }, []);

  const savePhoneNumber = useCallback(
    async (rawPhone: string, customDisplayName?: string) => {
      if (!user) {
        throw new Error('You must sign in with Google before saving your phone number.');
      }
      const { valid, normalized, error } = normalizePhoneNumber(rawPhone);
      if (!valid) {
        throw new Error(error || 'Invalid phone number.');
      }
      const safeName = sanitizeText(
        customDisplayName || profile?.displayName || user.displayName || 'Client',
        VALIDATION_LIMITS.displayNameMax,
      );
      const userDocRef = doc(db, 'users', user.uid);
      try {
        await updateDoc(userDocRef, {
          displayName: safeName || 'Client',
          phoneNumber: normalized,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user, profile?.displayName],
  );

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    const email = (user.email || '').toLowerCase();
    return isAdminDoc || APP_CONFIG.adminEmails.includes(email);
  }, [user, isAdminDoc]);

  const hasPhoneNumber = Boolean(
    profile?.phoneNumber && VALIDATION_LIMITS.phonePattern.test(profile.phoneNumber),
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      profileLoading,
      isAdmin,
      hasPhoneNumber,
      authError,
      signInWithGoogle,
      signOut,
      savePhoneNumber,
      clearAuthError,
    }),
    [
      user,
      profile,
      authReady,
      profileLoading,
      isAdmin,
      hasPhoneNumber,
      authError,
      signInWithGoogle,
      signOut,
      savePhoneNumber,
      clearAuthError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
