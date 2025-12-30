'use client';

import { User, onAuthStateChanged, Auth } from 'firebase/auth';
import { useEffect, useState } from 'react';

import { useAuth as useFirebaseAuth } from '../provider';

/**
 * Hook to get the current authenticated user and loading state.
 * It ensures that Firebase Auth is ready before checking the user state.
 * @returns An object containing the user, loading status, and any auth error.
 */
export function useUser() {
  const auth = useFirebaseAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!auth) {
      // If auth service is not ready, we are not loading a user, but it's not an error yet.
      // The provider will handle the availability of the auth service.
      setLoading(false);
      return;
    }

    // Auth service is available, start listening for state changes.
    setLoading(true);
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setUser(user);
        setLoading(false);
      },
      (error) => {
        console.error("useUser Auth Error:", error);
        setError(error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [auth]); // Re-run effect if the auth instance changes

  return { user, loading, error };
}

/**
 * Hook to get the Firebase Auth service instance directly.
 * @returns The Firebase Auth instance.
 */
export function useAuth(): Auth {
    // This hook now safely calls useFirebaseAuth at the top level.
    const auth = useFirebaseAuth();
    if (!auth) {
        // This should theoretically not happen if used within the provider,
        // but it's a safe fallback.
        throw new Error("useAuth must be used within a FirebaseProvider with a valid auth instance.");
    }
    return auth;
}
