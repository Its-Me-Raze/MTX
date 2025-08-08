
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isDeveloper?: boolean;
};

export default function DeveloperConfirmPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedActiveUser = localStorage.getItem("user");
      if (storedActiveUser) {
        const parsedUser: UserData = JSON.parse(storedActiveUser);
        setUser(parsedUser);
        if (parsedUser.isDeveloper) {
          router.replace("/developer/dashboard");
        }
      } else {
        // No active user, redirect to developer login
        router.replace("/developer/login");
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      router.replace("/developer/login");
    }
  }, [router]);

  const handleConfirm = () => {
    if (!user) return;
    
    // Update user status in local storage
    const updatedUser = { ...user, isDeveloper: true };
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Update user in the global user list as well
    const storedUsers = localStorage.getItem("matrix_users");
    if (storedUsers) {
      const userList: UserData[] = JSON.parse(storedUsers);
      const updatedList = userList.map(u => u.uid === user.uid ? updatedUser : u);
      localStorage.setItem('matrix_users', JSON.stringify(updatedList));
    }

    toast({
        title: "Welcome, Developer!",
        description: "Your account has been upgraded.",
    });

    router.push("/developer/dashboard");
  };

  const getInitials = (name: string | null | undefined) => {
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase() : "U";
  };
  
  if (!user) {
    // Render nothing or a loader while redirecting
    return null;
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>
        <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
            <CardHeader className="text-center items-center">
                 <div className="p-4 bg-primary/10 rounded-full mb-2 w-fit">
                    <ShieldCheck className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="font-headline text-2xl">Become a MATRIX Developer</CardTitle>
                <CardDescription>Upgrade your account to access our developer tools and APIs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-lg border">
                     <Avatar className="h-12 w-12">
                        <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold">{user.displayName}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                </div>
                 <p className="text-xs text-muted-foreground text-center px-4">
                    By clicking "Continue", you are upgrading your standard MATRIX account to a Developer Account and agree to our{' '}
                    <Link href="/terms" target="_blank" className="underline text-primary">Terms & Conditions</Link>.
                </p>
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
                <Button className="w-full font-bold" onClick={handleConfirm}>
                    Continue as a Developer <ArrowRight />
                </Button>
                <Link href="/" className="w-full">
                    <Button variant="ghost" className="w-full text-muted-foreground">
                       Maybe later
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    </div>
  );
}

