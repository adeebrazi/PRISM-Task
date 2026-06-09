'use client';

import { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { onAuthStateChanged, type User, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { useAuth, useFirestore } from '../provider';
import { upsertUserProfile } from '@/lib/firebase-services';
import type { Firestore } from 'firebase/firestore';

interface UserContextValue {
    user: User | null;
    isLoading: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const auth = useAuth();
    const firestore = useFirestore();
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user && firestore) {
                 upsertUserProfile(firestore, user);
            }
            setUser(user);
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [auth, firestore]);
    
    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            // The onAuthStateChanged listener will handle the user profile creation
        } catch (error) {
            console.error("Error during Google sign-in:", error);
        }
    };
    
    const signOut = async () => {
        try {
            await firebaseSignOut(auth);
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    const value = useMemo(() => ({
        user,
        isLoading,
        signInWithGoogle,
        signOut
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [user, isLoading]);

    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
