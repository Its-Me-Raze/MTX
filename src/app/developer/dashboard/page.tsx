
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Settings, Code, LogOut } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isDeveloper?: boolean;
};

export default function DeveloperDashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser: UserData = JSON.parse(storedUser);
        if (parsedUser.isDeveloper) {
            setUser(parsedUser);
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

  const handleSignOut = () => {
    localStorage.removeItem("user");
    toast({ title: "Signed Out", description: "You have been logged out of your developer account." });
    router.push("/developer/login");
  };

  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase() : "D";
  };

  if (!user) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>
      <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
        <CardHeader className="text-center items-center">
            <Avatar className="h-20 w-20 mb-2 border-2 border-primary">
                <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "Dev"} />
                <AvatarFallback className="text-2xl">{getInitials(user.displayName)}</AvatarFallback>
            </Avatar>
        </CardHeader>
        <CardContent className="text-center">
          <CardTitle className="font-headline text-2xl mb-2">Welcome, {user.displayName}</CardTitle>
          <CardDescription>This is your Developer Dashboard. Manage your API keys and applications here.</CardDescription>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
            <Button className="w-full" disabled>
                <Code className="mr-2 h-4 w-4" />
                Manage API Keys (coming soon)
            </Button>
            <Link href="/dashboard/profile" className="w-full">
                 <Button variant="outline" className="w-full">
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Profile
                </Button>
            </Link>
            <Button variant="ghost" className="w-full text-muted-foreground" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
