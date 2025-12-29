"use client"

import React, { useMemo, type ReactNode } from "react"
import { FirebaseProvider } from "@/firebase/provider"
import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { firebaseConfig } from "@/firebase/config"

interface FirebaseClientProviderProps {
  children: ReactNode
}

export function FirebaseClientProvider({
  children,
}: FirebaseClientProviderProps) {
  const firebaseServices = useMemo(() => {
    // This logic ensures Firebase is initialized correctly for Vercel.
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
    return {
      firebaseApp: app,
      auth: getAuth(app),
      firestore: getFirestore(app),
    }
  }, []) // Empty dependency array ensures this runs only once on mount

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  )
}
