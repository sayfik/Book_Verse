import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../lib/apiClient';
import { auth, googleProvider } from '../lib/firebase';
import {
  checkIsFirestoreAdmin,
  ensureUserProfile,
  updateUserProfileFields,
} from '../lib/firestoreService';
import { uploadUserAvatarImage } from '../lib/storageService';
import type { UserProfile } from '../types/book';

interface AuthContextValue {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  backendAdminVerified: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (displayName: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfileData: (
    updates: Partial<
      Pick<
        UserProfile,
        'displayName' | 'avatarUrl' | 'phone' | 'city' | 'country' | 'address' | 'postalCode'
      >
    >
  ) => Promise<void>;
  uploadAvatar: (file: File) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [backendAdminVerified, setBackendAdminVerified] = useState(false);

  const hydrateUser = useCallback(async (firebaseUser: FirebaseUser | null) => {
    if (!firebaseUser) {
      setProfile(null);
      setIsAdmin(false);
      setBackendAdminVerified(false);
      return;
    }

    try {
      const [loadedProfile, firestoreAdmin] = await Promise.all([
        ensureUserProfile(firebaseUser),
        checkIsFirestoreAdmin(firebaseUser),
      ]);
      setProfile(loadedProfile);
      setIsAdmin(firestoreAdmin);

      // Verify ID token & admin status on the Express backend via Firebase Admin SDK
      try {
        await apiRequest<{ authorized: boolean }>('/api/admin/verify', { method: 'POST' });
        setBackendAdminVerified(true);
      } catch {
        setBackendAdminVerified(false);
      }
    } catch (err) {
      console.error('Failed to hydrate user profile:', err);
      setProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? '',
        displayName: firebaseUser.displayName ?? 'Reader',
        role: 'customer',
        avatarUrl: firebaseUser.photoURL ?? undefined,
      });
      setIsAdmin(false);
      setBackendAdminVerified(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      void hydrateUser(firebaseUser).finally(() => {
        setAuthReady(true);
      });
    });
    return unsubscribe;
  }, [hydrateUser]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerWithEmail = useCallback(
    async (displayName: string, email: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
      }
      await sendEmailVerification(cred.user).catch(() => {
        // Ignore if email verification sending is throttled
      });
      await hydrateUser(cred.user);
    },
    [hydrateUser]
  );

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    await hydrateUser(auth.currentUser);
  }, [hydrateUser]);

  const updateProfileData = useCallback(
    async (
      updates: Partial<
        Pick<
          UserProfile,
          'displayName' | 'avatarUrl' | 'phone' | 'city' | 'country' | 'address' | 'postalCode'
        >
      >
    ) => {
      if (!auth.currentUser) throw new Error('Not authenticated.');
      await updateUserProfileFields(auth.currentUser.uid, updates);
      if (updates.displayName) {
        await updateProfile(auth.currentUser, { displayName: updates.displayName }).catch(() => {});
      }
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    },
    []
  );

  const uploadAvatar = useCallback(async (file: File) => {
    if (!auth.currentUser) throw new Error('Not authenticated.');
    const url = await uploadUserAvatarImage(auth.currentUser.uid, file);
    await updateUserProfileFields(auth.currentUser.uid, { avatarUrl: url });
    setProfile((prev) => (prev ? { ...prev, avatarUrl: url } : prev));
    return url;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      authReady,
      isAdmin,
      backendAdminVerified,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      resetPassword,
      signOut,
      refreshProfile,
      updateProfileData,
      uploadAvatar,
    }),
    [
      authReady,
      backendAdminVerified,
      isAdmin,
      profile,
      refreshProfile,
      registerWithEmail,
      resetPassword,
      signInWithEmail,
      signInWithGoogle,
      signOut,
      updateProfileData,
      uploadAvatar,
      user,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
