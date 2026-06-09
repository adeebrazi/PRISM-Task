export function getFirebaseConfig() {
    const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    // Check for missing or placeholder values
    if (
        !firebaseConfig.apiKey || firebaseConfig.apiKey.includes('YOUR_') ||
        !firebaseConfig.projectId || firebaseConfig.projectId.includes('YOUR_')
    ) {
        throw new Error('Missing or invalid Firebase config. Make sure to set NEXT_PUBLIC_FIREBASE_* environment variables in your .env file with actual values from your Firebase project.');
    }

    return firebaseConfig;
}
