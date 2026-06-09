'use client';

import { useState, useEffect } from 'react';
import { initializeFirebase, FirebaseProvider } from '@/firebase';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { Loader2 } from 'lucide-react';

interface FirebaseClientProviderProps {
  children: React.ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [instances, setInstances] = useState<{
    firebaseApp: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const { firebaseApp, auth, firestore } = initializeFirebase();
      setInstances({ firebaseApp, auth, firestore });
    } catch (e: any) {
      console.error("Failed to initialize Firebase", e);
      setError(e.message || "Failed to initialize Firebase. Please check your configuration.");
    }
    
    // Service Worker Registration for PWA
    let swListener: (() => void) | undefined;
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const registerSW = () => {
        navigator.serviceWorker.register('/sw.js')
          .then((reg) => console.log('Service Worker registered successfully:', reg.scope))
          .catch((err) => console.error('Service Worker registration failed:', err));
      };

      if (document.readyState === 'complete') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW);
        swListener = registerSW;
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      if (swListener) {
        window.removeEventListener('load', swListener);
      }
    };
  }, []);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground p-4">
        <div className="max-w-md w-full text-center bg-card p-8 rounded-lg shadow-lg border border-destructive/50">
          <h1 className="text-2xl font-bold text-destructive mb-4">Configuration Error</h1>
          <p className="mb-4">The application could not connect to its backend services.</p>
          <div className="text-sm text-left text-muted-foreground bg-muted p-4 rounded-md">
            <p className="font-semibold text-foreground">Error details:</p>
            <p>{error}</p>
          </div>
           <p className="mt-6 text-sm">Please ensure your Firebase environment variables (<code>NEXT_PUBLIC_FIREBASE_*</code>) are correctly set up in your <code>.env</code> file at the root of your project.</p>
        </div>
      </div>
    )
  }

  if (!instances) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <FirebaseProvider
      firebaseApp={instances.firebaseApp}
      auth={instances.auth}
      firestore={instances.firestore}
    >
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
}
