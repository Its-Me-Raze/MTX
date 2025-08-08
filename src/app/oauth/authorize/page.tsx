
"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertTriangle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

type AppData = {
  id: string;
  name: string;
  iconUrl?: string;
  clientId: string;
};

function AuthorizePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [app, setApp] = useState<AppData | null>(null);
  const [user, setUser] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const clientId = searchParams.get('client_id');
      const redirectUri = searchParams.get('redirect_uri');

      if (!clientId || !redirectUri) {
        setError("Missing required parameters (client_id, redirect_uri).");
        setIsLoading(false);
        return;
      }

      // Find the app by client_id from localStorage
      const allUsers = Object.keys(localStorage).filter(k => k.startsWith('matrix_dev_apps_'));
      let foundApp: AppData | null = null;
      for (const key of allUsers) {
        const userApps: AppData[] = JSON.parse(localStorage.getItem(key) || '[]');
        const app = userApps.find(a => a.clientId === clientId);
        if (app) {
          foundApp = app;
          break;
        }
      }

      if (!foundApp) {
        setError("Invalid client_id. This application is not registered with MATRIX.");
        setIsLoading(false);
        return;
      }
      setApp(foundApp);

      // Get the currently active user
      const storedUser = localStorage.getItem('user');
      if (!storedUser) {
        // If no user is logged in, redirect to login page with a callback
        const callbackUrl = `/oauth/authorize?${searchParams.toString()}`;
        router.push(`/login?redirect=${encodeURIComponent(callbackUrl)}`);
        return;
      }
      setUser(JSON.parse(storedUser));

    } catch (e) {
      setError("An unexpected error occurred while loading application data.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [searchParams, router]);
  
  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase() : "?";
  };

  const handleAuthorize = () => {
    const redirectUri = searchParams.get('redirect_uri');
    if (redirectUri) {
      const url = new URL(redirectUri);
      url.searchParams.set('code', `auth_code_${crypto.randomUUID()}`);
      url.searchParams.set('state', searchParams.get('state') || '');
      window.location.href = url.toString();
    }
  };

  const handleCancel = () => {
     const redirectUri = searchParams.get('redirect_uri');
     if (redirectUri) {
        const url = new URL(redirectUri);
        url.searchParams.set('error', 'access_denied');
        url.searchParams.set('error_description', 'The user denied the request.');
        window.location.href = url.toString();
     } else {
        router.push('/');
     }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Authorization Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (!app || !user) {
    return null; // Should be handled by loaders/redirects
  }

  return (
    <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
      <CardHeader className="text-center items-center pb-0">
         <div className="flex items-center justify-center space-x-2">
            <Avatar className="h-16 w-16 border-2 shadow-sm">
                <AvatarImage src={app.iconUrl} />
                <AvatarFallback>{getInitials(app.name)}</AvatarFallback>
            </Avatar>

             <div className="flex-1 border-t-2 border-dashed"></div>
             <div className="text-muted-foreground font-bold text-sm">CONNECT</div>
            <div className="flex-1 border-t-2 border-dashed"></div>

             <Avatar className="h-16 w-16 border-2 shadow-sm">
                <AvatarImage src={user.photoURL || undefined} />
                <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
            </Avatar>
        </div>
        <CardTitle className="font-headline text-2xl pt-4">
          <span className="font-bold text-primary">{app.name}</span> wants to connect to your account
        </CardTitle>
        <CardDescription>
            This will allow <span className="font-semibold">{app.name}</span> to:
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 px-10 pt-4">
        <ul className="space-y-2 text-sm list-disc list-inside bg-muted/50 p-4 rounded-lg">
            <li>Access your MATRIX username and avatar.</li>
            <li>Access your MATRIX email address.</li>
        </ul>
        <p className="text-xs text-muted-foreground text-center">
            By authorizing, you agree to MATRIX's <Link href="/terms" target="_blank" className="underline">Terms of Service</Link> and the application's terms. You can revoke access at any time in your MATRIX account settings.
        </p>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <Button className="w-full font-bold" onClick={handleAuthorize}>Authorize</Button>
        <Button variant="ghost" className="w-full" onClick={handleCancel}>Cancel</Button>
      </CardFooter>
    </Card>
  );
}


export default function AuthorizePage() {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
             <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>
              <header className="absolute top-0 left-0 right-0 p-4 md:p-6">
                <h1 className="text-2xl font-bold font-headline text-primary">
                    MATRIX
                </h1>
            </header>
            <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin" />}>
                <AuthorizePageContent />
            </Suspense>
        </div>
    )
}

    