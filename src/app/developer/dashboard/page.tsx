
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Home, Code, Settings, PlusCircle, ArrowLeft, Copy, Upload, Image as ImageIcon, KeyRound, BookOpen, Link as LinkIcon, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from '@/components/theme-toggle';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from '@/components/ui/label';
import { motion, AnimatePresence } from 'framer-motion';
import { FloatingSidebar, SidebarButton } from '@/components/ui/floating-sidebar';
import Link from "next/link";


type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isDeveloper?: boolean;
};

type AppData = {
    id: string;
    name: string;
    iconUrl?: string;
    clientId: string;
    clientSecret: string;
}

const IMGBB_API_KEY = "cebcb7546aca25ed5c92ab3ff6491b1c";

export default function DeveloperDashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [apps, setApps] = useState<AppData[]>([]);
  const [activeView, setActiveView] = useState('home'); // 'home', 'api', 'settings'
  const [selectedApp, setSelectedApp] = useState<AppData | null>(null);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [newAppName, setNewAppName] = useState("");

  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser: UserData = JSON.parse(storedUser);
        if (parsedUser.isDeveloper) {
            setUser(parsedUser);
            // Load apps for this user
            const storedApps = localStorage.getItem(`matrix_dev_apps_${parsedUser.uid}`);
            if (storedApps) {
                setApps(JSON.parse(storedApps));
            }
        } else {
            router.replace('/developer/confirm');
        }
      } else {
        router.replace('/developer/login');
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem("user");
      router.replace("/developer/login");
    }
  }, [router]);

  const saveAppsToLocal = (updatedApps: AppData[]) => {
      if(user) {
          localStorage.setItem(`matrix_dev_apps_${user.uid}`, JSON.stringify(updatedApps));
      }
  }

  const handleCreateApp = () => {
      if (!newAppName.trim() || !user) return;
      const newApp: AppData = {
          id: crypto.randomUUID(),
          name: newAppName.trim(),
          clientId: `cid_${crypto.randomUUID().replace(/-/g, '')}`,
          clientSecret: `csec_${crypto.randomUUID().replace(/-/g, '')}`,
      }
      const updatedApps = [...apps, newApp];
      setApps(updatedApps);
      saveAppsToLocal(updatedApps);
      setNewAppName("");
      setCreateDialogOpen(false);
      toast({ title: "App Created!", description: `Your new app "${newApp.name}" is ready.`});
  }
  
  const handleAppSelect = (app: AppData) => {
      setSelectedApp(app);
      setActiveView('app-details');
  }

  const updateSelectedApp = (updatedApp: AppData) => {
      const updatedApps = apps.map(app => app.id === updatedApp.id ? updatedApp : app);
      setApps(updatedApps);
      saveAppsToLocal(updatedApps);
      setSelectedApp(updatedApp);
  }

  const handleViewChange = (view: string) => {
      if (!selectedApp && (view === 'api' || view === 'app-details')) {
          setActiveView('home');
          return;
      }
       if (view === 'home') {
          setSelectedApp(null);
      }
      setActiveView(view);
  }

  const handleBackToHome = () => {
      setActiveView('home');
      setSelectedApp(null);
  }


  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex min-h-screen w-full bg-background font-body relative">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,transparent_0.5px)] [background-size:32px_32px]"></div>
      
      <FloatingSidebar>
          <SidebarButton tooltip="Home" isActive={activeView === 'home'} onClick={() => handleViewChange('home')}><Home /></SidebarButton>
          <SidebarButton tooltip="API Credentials" isActive={activeView === 'api'} onClick={() => handleViewChange('api')} disabled={!selectedApp}><KeyRound /></SidebarButton>
          <SidebarButton tooltip="App Settings" isActive={activeView === 'app-details'} onClick={() => handleViewChange('app-details')} disabled={!selectedApp}><Settings /></SidebarButton>
      </FloatingSidebar>

      <div className="flex flex-col w-full p-4 md:p-8">
        <header className="flex items-center justify-between w-full mb-8">
            <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold font-headline text-primary pl-20">MTX / DEV</h1>
            </div>
            <ThemeToggle />
        </header>

        <main className="w-full">
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeView}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                >
                    {activeView === 'home' && <HomeView apps={apps} onAppSelect={handleAppSelect} setCreateDialogOpen={setCreateDialogOpen} />}
                    {activeView === 'api' && selectedApp && <ApiView app={selectedApp} onBack={handleBackToHome} />}
                    {activeView === 'app-details' && selectedApp && <AppSettingsView app={selectedApp} onAppUpdate={updateSelectedApp} onBack={handleBackToHome} />}
                </motion.div>
            </AnimatePresence>
        </main>
      </div>

       <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create a new application</DialogTitle>
                </DialogHeader>
                <div className="space-y-2 py-4">
                    <Label htmlFor="appName">Application Name</Label>
                    <Input id="appName" placeholder="My Awesome App" value={newAppName} onChange={(e) => setNewAppName(e.target.value)} />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleCreateApp} disabled={!newAppName.trim()}>Create App</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}

const HomeView = ({ apps, onAppSelect, setCreateDialogOpen }: { apps: AppData[], onAppSelect: (app: AppData) => void, setCreateDialogOpen: (open: boolean) => void }) => {
    return (
        <div className="pl-16">
            <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
                <h2 className="text-3xl font-bold font-headline">Your Applications</h2>
                 <Button onClick={() => setCreateDialogOpen(true)}>
                    <PlusCircle className="mr-2" />
                    Create New App
                </Button>
            </div>
            {apps.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {apps.map(app => (
                        <Card key={app.id} className="hover:shadow-lg hover:-translate-y-1 transition-transform cursor-pointer" onClick={() => onAppSelect(app)}>
                            <CardHeader className="flex flex-row items-center gap-4">
                                <Avatar className="h-12 w-12 border">
                                    <AvatarImage src={app.iconUrl} />
                                    <AvatarFallback>{app.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle>{app.name}</CardTitle>
                                    <CardDescription>Client ID: {app.clientId.substring(0,12)}...</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-semibold">No applications yet</h3>
                    <p className="text-muted-foreground mt-2">Click "Create New App" to get started.</p>
                </div>
            )}
        </div>
    );
};

const AppSettingsView = ({ app, onAppUpdate, onBack }: { app: AppData, onAppUpdate: (app: AppData) => void, onBack: () => void }) => {
    const [appName, setAppName] = useState(app.name);
    const [appIconFile, setAppIconFile] = useState<File | null>(null);
    const [iconPreview, setIconPreview] = useState(app.iconUrl);
    const [isUploading, setIsUploading] = useState(false);
    const { toast } = useToast();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAppIconFile(file);
            setIconPreview(URL.createObjectURL(file));
        }
    };
    
    const handleSave = async () => {
        setIsUploading(true);
        let iconUrl = app.iconUrl;

        if (appIconFile) {
            const formData = new FormData();
            formData.append("image", appIconFile);
            try {
                const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                    method: "POST",
                    body: formData,
                });
                const imgbbResult = await response.json();
                if (imgbbResult.success) {
                    iconUrl = imgbbResult.data.url;
                } else {
                    throw new Error(imgbbResult.error?.message || "Image upload failed.");
                }
            } catch (error: any) {
                 toast({ variant: "destructive", title: "Upload Failed", description: error.message });
                 setIsUploading(false);
                 return;
            }
        }
        
        onAppUpdate({ ...app, name: appName, iconUrl: iconUrl });
        setIsUploading(false);
        toast({ title: "App Updated", description: "Your application settings have been saved." });
    }

    return (
         <Card className="max-w-2xl mx-auto ml-16">
            <CardHeader>
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={onBack}>
                        <ArrowLeft />
                    </Button>
                    <div>
                        <CardTitle className="font-headline text-2xl">Application Settings</CardTitle>
                        <CardDescription>Manage your app's profile and basic information.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Application Icon</Label>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20 border">
                            <AvatarImage src={iconPreview} />
                            <AvatarFallback><ImageIcon /></AvatarFallback>
                        </Avatar>
                        <Button asChild variant="outline">
                            <label className="cursor-pointer">
                                <Upload className="mr-2" /> Upload Icon
                                <Input type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                            </label>
                        </Button>
                    </div>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="appNameSettings">Application Name</Label>
                    <Input id="appNameSettings" value={appName} onChange={(e) => setAppName(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleSave} disabled={isUploading}>
                    {isUploading ? "Saving..." : "Save Changes"}
                </Button>
            </CardFooter>
        </Card>
    )
}

const ApiView = ({ app, onBack }: { app: AppData, onBack: () => void }) => {
    const { toast } = useToast();
    const [isDocsOpen, setDocsOpen] = useState(false);
    const [redirectUri, setRedirectUri] = useState('');
    const [generatedLink, setGeneratedLink] = useState('');

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${field} has been copied to your clipboard.`});
    }

    const handleGenerateLink = () => {
        if (!redirectUri) {
            toast({ variant: 'destructive', title: 'Redirect URI required', description: 'Please enter a valid redirect URI.' });
            return;
        }
        const authUrl = new URL(`${window.location.origin}/oauth/authorize`);
        authUrl.searchParams.set('client_id', app.clientId);
        authUrl.searchParams.set('redirect_uri', redirectUri);
        authUrl.searchParams.set('response_type', 'code');
        authUrl.searchParams.set('scope', 'identify email');
        setGeneratedLink(authUrl.toString());
    }

    return (
        <div className="pl-16">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                     <div className="flex items-center gap-4">
                        <Button variant="outline" size="icon" onClick={onBack}>
                            <ArrowLeft />
                        </Button>
                        <div>
                            <CardTitle className="font-headline text-2xl">API Credentials</CardTitle>
                            <CardDescription>Your secret keys for the "{app.name}" application.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Client ID</Label>
                        <div className="flex items-center gap-2">
                            <Input value={app.clientId} readOnly />
                            <Button variant="outline" size="icon" onClick={() => copyToClipboard(app.clientId, 'Client ID')}><Copy/></Button>
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label>Client Secret</Label>
                         <div className="flex items-center gap-2">
                            <Input type="password" value={app.clientSecret} readOnly />
                            <Button variant="outline" size="icon" onClick={() => copyToClipboard(app.clientSecret, 'Client Secret')}><Copy/></Button>
                        </div>
                    </div>
                    <div className="space-y-4 pt-4 border-t">
                        <Label className="font-semibold">OAuth2 URL Generator</Label>
                        <div className="space-y-2">
                           <Label htmlFor="redirect-uri" className="text-xs text-muted-foreground">Your Redirect URI</Label>
                            <Input id="redirect-uri" placeholder="https://your-app.com/callback" value={redirectUri} onChange={e => setRedirectUri(e.target.value)} />
                        </div>
                        <Button onClick={handleGenerateLink}><LinkIcon /> Generate Auth Link</Button>
                        {generatedLink && (
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Generated Link</Label>
                                <div className="flex items-center gap-2">
                                    <Input value={generatedLink} readOnly className="text-xs" />
                                    <Button variant="outline" size="icon" onClick={() => copyToClipboard(generatedLink, 'Generated Link')}><Copy/></Button>
                                    <Link href={generatedLink} target="_blank">
                                        <Button variant="secondary" size="icon"><ExternalLink /></Button>
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
                 <CardFooter className="flex-col items-start gap-4 pt-4 border-t">
                    <h3 className="font-semibold">Getting Started</h3>
                    <p className="text-sm text-muted-foreground">
                        Ready to integrate MATRIX Login? Follow our step-by-step guide to get up and running in minutes.
                    </p>
                    <Button variant="secondary" onClick={() => setDocsOpen(true)}>
                        <BookOpen className="mr-2" />
                        How to set up MATRIX Login
                    </Button>
                </CardFooter>
            </Card>

             <Dialog open={isDocsOpen} onOpenChange={setDocsOpen}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-headline">Setting Up MATRIX Login</DialogTitle>
                    </DialogHeader>
                    <div className="prose prose-sm dark:prose-invert max-h-[60vh] overflow-y-auto p-1 pr-4">
                        <p>Follow these steps to integrate MATRIX's secure authentication into your application. It's designed to be as straightforward as possible, similar to other OAuth providers.</p>
                        
                        <h4>1. Redirect to MATRIX Authorization URL</h4>
                        <p>First, your application needs to redirect the user to the MATRIX authorization endpoint. You'll include your `client_id`, a `redirect_uri` (which must be registered in your app settings), the `response_type`, and the `scope`.</p>
                        <pre><code>
                            {`https://matrix.example.com/oauth/authorize?\n` +
                            `  client_id=${app.clientId}\n` +
                            `  &redirect_uri=https://YOUR_APP/callback\n` +
                            `  &response_type=code\n` +
                            `  &scope=identify+email`}
                        </code></pre>

                        <h4>2. User Authorizes Application</h4>
                        <p>The user will be prompted to log into their MATRIX account and authorize your application to access the information defined in the `scope`.</p>

                        <h4>3. Handle the Redirect and Exchange Code for a Token</h4>
                        <p>After authorization, MATRIX will redirect the user back to your `redirect_uri` with an authorization `code` in the query parameters. Your server must then exchange this code for an access token by making a POST request to the token endpoint.</p>
                         <pre><code>
                            {`POST /oauth/token\n` +
                             `Host: api.matrix.example.com\n` +
                             `Content-Type: application/x-www-form-urlencoded\n\n` +
                             `client_id=${app.clientId}\n` +
                             `&client_secret=${app.clientSecret}\n` +
                             `&grant_type=authorization_code\n` +
                             `&code=THE_CODE_FROM_REDIRECT\n` +
                             `&redirect_uri=https://YOUR_APP/callback`}
                        </code></pre>

                        <h4>4. Use the Access Token</h4>
                        <p>The token endpoint will return an `access_token`. You can now use this token to make authenticated requests to the MATRIX API to fetch user information.</p>
                        <pre><code>
                            {`GET /users/@me\n`+
                            `Host: api.matrix.example.com\n`+
                            `Authorization: Bearer THE_ACCESS_TOKEN`}
                        </code></pre>

                        <p>And that's it! You've successfully integrated MATRIX Login.</p>
                    </div>
                </DialogContent>
            </Dialog>

        </div>
    )
}

    