'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  getAdditionalUserInfo,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { ref, set, get, update } from 'firebase/database';
import { auth, googleProvider, database } from '@/lib/firebase';
import { setAnalyticsUserId, setAnalyticsUserProperties, trackUserSignUp, trackUserSignIn } from '@/lib/analytics';
import { HOUSES } from '@/db/mock-data';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<{ isNewUser: boolean }>;
  updateUserProfile: (displayName?: string, photoURL?: string, house?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          // Check if we've already synced this user in this tab session to avoid lag
          const sessionKey = `auth_verified_${user.uid}`;
          const isVerified = sessionStorage.getItem(sessionKey);

          if (!isVerified) {
            console.log(`[AuthContext] Syncing user data for ${user.uid}...`);
            await saveUserToDatabase(user);
            sessionStorage.setItem(sessionKey, 'true');
          }

          // Set cookie for Server Components to access uid (Using Lax for better reliability)
          document.cookie = `uid=${user.uid}; path=/; max-age=31536000; SameSite=Lax`;

          // Set analytics user tracking
          setAnalyticsUserId(user.uid);
          setAnalyticsUserProperties({
            user_id: user.uid,
            email: user.email,
            display_name: user.displayName,
            email_verified: user.emailVerified,
            creation_time: user.metadata.creationTime,
            last_sign_in_time: user.metadata.lastSignInTime,
          });
        } else {
          // Clear session flag and cookie
          sessionStorage.clear();
          document.cookie = `uid=; path=/; max-age=0; SameSite=Lax`;
        }
        setUser(user);
      } catch (error) {
        console.error("[AuthContext] Critical error in auth state listener:", error);
        setUser(user); // Still set the user even if database save fails
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const saveUserToDatabase = async (user: User) => {
    try {
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);

      // Deterministic house calculation for consistency with fallback logic
      const charSum = user.uid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const deterministicHouse = HOUSES[charSum % HOUSES.length].name;

      if (!snapshot.exists()) {
        console.log(`[AuthContext] Creating new user record in DB: ${user.uid}`);
        // Create new user record
        await set(userRef, {
          uid: user.uid,
          email: user.email || "",
          displayName: user.displayName || user.email?.split('@')[0] || "User",
          photoURL: user.photoURL || "",
          createdAt: new Date().toISOString(),
          hearts: 5, // Start with 5 hearts
          points: 0,
          activeCourse: null,
          house: null, // Allow new users to go through sorting
          userProgress: []
        });

        // Initialize userProgress node too
        const userProgressRef = ref(database, `userProgress/${user.uid}`);
        await update(userProgressRef, {
          userId: user.uid,
          userName: user.displayName || user.email?.split('@')[0] || "User",
          userImageSrc: user.photoURL || "",
          house: null,
          hearts: 5,
          points: 0,
          coins: 0,
          activeCourseId: null
        });
        console.log("[AuthContext] New user database initialization complete");
      } else {
        // Update existing user with latest info
        const existingData = snapshot.val();

        // STRICT Legacy Check:
        // Only assign a fallback house if they have REAL progress but the house field is missing.
        // If house is explicitly 'null', it means they are a new user awaiting sorting.
        const hasProgress = (Number(existingData.points) > 0 || existingData.activeCourse || existingData.activeCourseId);
        const isLegacyMissingHouse = !existingData.hasOwnProperty('house') && hasProgress;

        const assignedHouse = isLegacyMissingHouse ? deterministicHouse : (existingData.house ?? null);

        await set(userRef, {
          ...existingData,
          displayName: user.displayName || existingData.displayName || user.email?.split('@')[0] || "User",
          photoURL: user.photoURL || existingData.photoURL || "",
          email: user.email || existingData.email || "",
          house: assignedHouse,
          hearts: existingData.hearts || 5,
          points: existingData.points || 0,
        });

        // Sync house to userProgress ONLY if it was a legacy migration or a fix for missing sync
        if (isLegacyMissingHouse || (assignedHouse && !isLegacyMissingHouse)) {
          const userProgressRef = ref(database, `userProgress/${user.uid}`);
          await update(userProgressRef, { house: assignedHouse });
        }
      }
      console.log("[AuthContext] User profile sync complete");
    } catch (dbError) {
      console.error("[AuthContext] Database synchronization failed:", dbError);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      trackUserSignIn('email_password');
    } catch (error: any) {
      console.error("Sign-In Error:", error);

      if (error.code === 'auth/user-not-found') {
        throw new Error('No account found with this email address. Please sign up first.');
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        throw new Error('Incorrect email or password. Please check your credentials and try again.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address format.');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Please try again later.');
      } else if (error.code === 'auth/user-disabled') {
        throw new Error('This account has been disabled. Please contact support.');
      } else {
        throw new Error('Sign-in failed. Please check your credentials and try again.');
      }
    }
  };

  const signUp = async (email: string, password: string, displayName?: string) => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);

      if (displayName) {
        await updateProfile(user, { displayName });
      }

      trackUserSignUp('email_password');
    } catch (error: any) {
      console.error("Sign-Up Error:", error);

      if (error.code === 'auth/email-already-in-use') {
        throw new Error('An account with this email already exists. Please sign in instead.');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters long.');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Invalid email address format.');
      } else {
        throw new Error('Account creation failed. Please try again.');
      }
    }
  };

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const additionalUserInfo = getAdditionalUserInfo(result);
      const isNewUser = additionalUserInfo?.isNewUser || false;

      trackUserSignIn('google');
      return { isNewUser };
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);

      // Provide user-friendly error messages
      if (error.code === 'auth/operation-not-allowed') {
        throw new Error('Google Sign-In is not enabled. Please contact support or use email/password sign-in.');
      } else if (error.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        throw new Error('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else {
        throw new Error(error.message || 'An error occurred during Google Sign-In. Please try again.');
      }
    }
  };

  const updateUserProfile = async (displayName?: string, photoURL?: string, house?: string) => {
    if (!user) throw new Error('No user logged in');

    try {
      // Update Firebase Auth Profile
      if (displayName || photoURL) {
        await updateProfile(user, { displayName, photoURL });
      }

      // Update Realtime Database
      const userRef = ref(database, `users/${user.uid}`);
      const userProgressRef = ref(database, `userProgress/${user.uid}`);

      const dbUpdates: any = {};
      if (displayName) dbUpdates.displayName = displayName;
      if (photoURL) dbUpdates.photoURL = photoURL;
      if (house) dbUpdates.house = house;

      if (Object.keys(dbUpdates).length > 0) {
        await update(userRef, dbUpdates);
      }

      const progressUpdates: any = {};
      if (displayName) progressUpdates.userName = displayName;
      if (photoURL) progressUpdates.userImageSrc = photoURL;
      if (house) progressUpdates.house = house;

      if (Object.keys(progressUpdates).length > 0) {
        await update(userProgressRef, progressUpdates);
      }

      // Refresh user state
      setUser({ ...user, displayName: displayName || user.displayName, photoURL: photoURL || user.photoURL } as User);
    } catch (error) {
      console.error("Update Profile Error:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      // Force full reload to /sign-in to clear all caches and states
      window.location.href = "/sign-in";
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    updateUserProfile,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};