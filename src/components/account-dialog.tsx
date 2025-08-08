"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, UserPlus, LogIn as LogInIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { auth } from "@/lib/firebase";

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export function AccountDialog() {
  const [user, setUser] = useState<UserData | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem("user");
        setUser(null);
    }
  }, [open]);

  const handleLogout = async () => {
    await auth.signOut();
    localStorage.removeItem("user");
    setUser(null);
    setOpen(false);
    router.push("/");
  };

  const getInitials = (name: string | null | undefined) => {
    return name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
      : "U";
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {user ? (
          <Avatar className="cursor-pointer h-9 w-9">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
            <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
          </Avatar>
        ) : (
          <Button variant="ghost" className="hover:bg-transparent">Log In</Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center font-headline text-2xl">
            {user ? `Welcome, ${user.displayName || "User"}` : "MATRIX Account"}
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          {user ? (
            <div className="flex flex-col items-center gap-4">
                <Avatar className="h-20 w-20">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
                    <AvatarFallback className="text-3xl">{getInitials(user.displayName)}</AvatarFallback>
                </Avatar>
              <div className="text-center">
                <p className="font-semibold">{user.displayName}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <Button onClick={() => { router.push('/dashboard'); setOpen(false); }} className="w-full hover:bg-primary">
                Go to Dashboard
              </Button>
              <Separator />
              <Button onClick={handleLogout} variant="ghost" className="w-full hover:bg-transparent">
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link href="/login" passHref>
                <Button onClick={() => setOpen(false)} className="w-full hover:bg-primary">
                  <LogInIcon className="mr-2 h-4 w-4" /> Sign in to an existing account
                </Button>
              </Link>
              <Link href="/register" passHref>
                <Button onClick={() => setOpen(false)} variant="outline" className="w-full hover:bg-accent">
                  <UserPlus className="mr-2 h-4 w-4" /> Create a new account
                </Button>
              </Link>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
