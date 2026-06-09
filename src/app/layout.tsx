import type { Metadata, Viewport } from "next";
import dynamic from 'next/dynamic';
import { Loader2 } from "lucide-react";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster";

const FirebaseClientProvider = dynamic(
  () => import('@/firebase/client-provider').then((mod) => mod.FirebaseClientProvider),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    ),
  }
);

const UserProvider = dynamic(
  () => import('@/firebase/auth/use-user').then((mod) => mod.UserProvider),
  { ssr: false }
);

export const metadata: Metadata = {
  title: "PRISM Tasks",
  description: "Intelligent Task Management",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#2563EB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={cn(
          "min-h-screen text-foreground font-body antialiased flex flex-col"
        )}
      >
        <FirebaseClientProvider>
          <UserProvider>
            <main className="flex-1 flex flex-col">{children}</main>
            <Toaster />
          </UserProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
