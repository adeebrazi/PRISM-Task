'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Loader2, Zap } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
        <path
            fill="#4285F4"
            d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.75 8.36,4.73 12.19,4.73C14.03,4.73 15.6,5.33 16.89,6.56L19.33,4.12C17.43,2.36 14.94,1.5 12.19,1.5C6.9,1.5 2.5,6.17 2.5,12C2.5,17.83 6.9,22.5 12.19,22.5C17.6,22.5 21.6,18.5 21.6,12.25C21.6,11.77 21.51,11.43 21.35,11.1Z"
        />
    </svg>
);


export default function LoginPage() {
  const { user, isLoading, signInWithGoogle } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace('/');
    }
  }, [isLoading, user, router]);

  if (isLoading || user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="ml-4">Loading your workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card/50 p-8 text-center shadow-2xl backdrop-blur-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20">
            <Zap className="h-8 w-8 text-primary" />
        </div>
        <h1 className="mb-2 text-2xl font-bold text-foreground">Welcome to PRISM Tasks</h1>
        <p className="mb-8 text-muted-foreground">Sign in to access your intelligent task management dashboard.</p>
        <Button onClick={signInWithGoogle} className="w-full" size="lg">
          <GoogleIcon />
          Sign In with Google
        </Button>
      </div>
    </div>
  );
}
