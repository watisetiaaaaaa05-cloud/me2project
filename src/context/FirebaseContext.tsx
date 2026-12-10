import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

interface FirebaseContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutFirebase: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(
  undefined
);

const syncUserProfileDoc = async (user: User): Promise<void> => {
  if (!user.email || !user.emailVerified) return;
  const userRef = doc(db, 'users', user.uid);
  const resolvedName = (
    user.displayName ||
    user.email.split('@')[0].replace(/[._-]+/g, ' ') ||
    'Pengguna me2project'
  )
    .trim()
    .slice(0, 120);
  const resolvedEmail = user.email.trim().toLowerCase().slice(0, 180);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        fullName: resolvedName,
        email: resolvedEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (
        existing.fullName !== resolvedName ||
        existing.email !== resolvedEmail
      ) {
        await setDoc(
          userRef,
          {
            uid: user.uid,
            fullName: resolvedName,
            email: resolvedEmail,
            createdAt: existing.createdAt,
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        );
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void syncUserProfileDoc(user).catch((err) => {
          console.error('Failed syncing user profile:', err);
        });
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await syncUserProfileDoc(result.user);
      }
      return result.user;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Popup login Google diblokir oleh browser. Izinkan popup lalu coba lagi.'
        );
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Gagal masuk dengan Google. Silakan coba lagi.'
        );
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutFirebase = async (): Promise<void> => {
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Failed to sign out:', err);
    }
  };

  const value = useMemo<FirebaseContextValue>(
    () => ({
      firebaseUser,
      authReady,
      authBusy,
      authError,
      clearAuthError: () => setAuthError(null),
      signInWithGoogle,
      signOutFirebase,
    }),
    [firebaseUser, authReady, authBusy, authError]
  );

  return (
    <FirebaseContext.Provider value={value}>
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
