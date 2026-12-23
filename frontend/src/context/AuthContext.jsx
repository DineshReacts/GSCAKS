import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../services/firebase';
import { api, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        setUser(fbUser);
        if (fbUser) {
          try {
            const synced = await api.syncUser({ full_name: fbUser.displayName || undefined });
            setProfile(synced);
          } catch {
            setProfile({
              email: fbUser.email,
              full_name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
              role: 'customer',
            });
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      });
      return () => unsub();
    }

    // Live database authentication fallback when Firebase Web SDK is not configured
    const existingToken = getStoredToken();
    if (!existingToken) {
      setLoading(false);
      return;
    }

    api
      .getMe()
      .then((me) => {
        setProfile(me);
        setUser({ email: me.email, displayName: me.full_name, uid: me.firebase_uid });
      })
      .catch(() => {
        setStoredToken('');
        setProfile(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    if (isFirebaseConfigured && auth) {
      return signInWithEmailAndPassword(auth, email, password);
    }
    const res = await api.loginUser({ email, password });
    setStoredToken(res.access_token);
    setProfile(res.user);
    setUser({ email: res.user.email, displayName: res.user.full_name, uid: res.user.firebase_uid });
    return res.user;
  };

  const register = async (email, password, fullName, phone = '') => {
    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName) {
        await firebaseUpdateProfile(cred.user, { displayName: fullName });
      }
      try {
        const synced = await api.syncUser({ full_name: fullName, phone });
        setProfile(synced);
      } catch {
        // Backend sync will retry on next auth event
      }
      return cred;
    }
    const res = await api.registerUser({
      email,
      password,
      full_name: fullName,
      phone: phone || undefined,
    });
    setStoredToken(res.access_token);
    setProfile(res.user);
    setUser({ email: res.user.email, displayName: res.user.full_name, uid: res.user.firebase_uid });
    return res.user;
  };

  const updateUserProfile = async ({ full_name, phone }) => {
    const updated = await api.updateProfile({ full_name, phone });
    setProfile(updated);
    setUser((prev) => (prev ? { ...prev, displayName: updated.full_name } : prev));
    return updated;
  };

  const loginWithGoogle = async () => {
    if (!auth || !googleProvider) throw new Error('Google Sign-In requires Firebase configuration.');
    return signInWithPopup(auth, googleProvider);
  };

  const resetPassword = async (email) => {
    if (isFirebaseConfigured && auth) {
      return sendPasswordResetEmail(auth, email);
    }
    return api.forgotPassword({ email });
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setStoredToken('');
    setUser(null);
    setProfile(null);
  };

  const value = {
    user,
    profile,
    isAdmin: profile?.role === 'admin',
    loading,
    isFirebaseConfigured,
    authMode: isFirebaseConfigured ? 'firebase' : 'database',
    login,
    register,
    updateUserProfile,
    loginWithGoogle,
    resetPassword,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
