import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../services/firebase';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const synced = await api.syncUser({ full_name: user.displayName || undefined });
          setProfile(synced);
        } catch {
          setProfile({
            email: user.email,
            full_name: user.displayName || user.email?.split('@')[0] || 'Customer',
            role: 'customer',
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    if (!auth) throw new Error('Firebase Authentication is not configured yet.');
    return signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email, password, fullName, phone = '') => {
    if (!auth) throw new Error('Firebase Authentication is not configured yet.');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (fullName) {
      await updateProfile(cred.user, { displayName: fullName });
    }
    try {
      const synced = await api.syncUser({ full_name: fullName, phone });
      setProfile(synced);
    } catch {
      // Backend sync will retry on next auth event
    }
    return cred;
  };

  const loginWithGoogle = async () => {
    if (!auth || !googleProvider) throw new Error('Google Sign-In is not configured yet.');
    return signInWithPopup(auth, googleProvider);
  };

  const resetPassword = async (email) => {
    if (!auth) throw new Error('Firebase Authentication is not configured yet.');
    return sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setProfile(null);
  };

  const value = {
    user: firebaseUser,
    profile,
    isAdmin: profile?.role === 'admin',
    loading,
    isFirebaseConfigured,
    login,
    register,
    loginWithGoogle,
    resetPassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
