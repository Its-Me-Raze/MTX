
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
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, UserPlus, LogIn as LogInIcon, Trash2, CheckCircle, User } from "lucide-react";
import { Separator } from "@/components/ui/separator";

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

export function AccountDialog() {
  const [activeUser, setActiveUser] = useState<UserData | null>(null);
  const [userList, setUserList] = useState<UserData[]>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  // Effect to load active user on initial component mount
  useEffect(() => {
    try {
      const storedActiveUser = localStorage.getItem("user");
      if (storedActiveUser) {
        setActiveUser(JSON.parse(storedActiveUser));
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      localStorage.removeItem("user");
    }
  }, []);

  // Effect to load full user list when dialog opens
  useEffect(() => {
    if (open) {
      try {
        const storedUsers = localStorage.getItem("matrix_users");
        const storedActiveUser = localStorage.getItem("user");

        if (storedUsers) {
          setUserList(JSON.parse(storedUsers));
        } else {
          setUserList([]);
        }

        if (storedActiveUser) {
          setActiveUser(JSON.parse(storedActiveUser));
        } else {
          setActiveUser(null);
        }

      } catch (error) {
        console.error("Failed to parse user data from localStorage", error);
        localStorage.removeItem("matrix_users");
        localStorage.removeItem("user");
        setActiveUser(null);
        setUserList([]);
      }
    }
  }, [open]);

  const handleAccountSelect = (user: UserData) => {
    localStorage.setItem('user', JSON.stringify(user));
    setActiveUser(user);
    setOpen(false);
    router.refresh();
  };

  const handleSignOut = (e: React.MouseEvent) => {
    e.stopPropagation();
    localStorage.removeItem("user");
    setActiveUser(null);
    setOpen(false); // Close dialog on sign out
    router.refresh();
  };
  
  const handleRemoveAccount = (e: React.MouseEvent, userToRemove: UserData) => {
    e.stopPropagation();
    const updatedList = userList.filter(u => u.uid !== userToRemove.uid);
    localStorage.setItem('matrix_users', JSON.stringify(updatedList));
    setUserList(updatedList);

    if (activeUser?.uid === userToRemove.uid) {
      localStorage.removeItem('user');
      setActiveUser(null);
    }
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
  
  const navigateAndClose = (path: string) => {
    router.push(path);
    setOpen(false);
  }

  const renderUserList = () => (
    <div className="flex flex-col gap-2">
      {userList.map((user) => (
        <div 
          key={user.uid} 
          className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer"
          onClick={() => handleAccountSelect(user)}
        >
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
            <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <p className="font-semibold">{user.displayName}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            {activeUser?.uid === user.uid && <p className="text-xs text-primary font-medium">Active</p>}
          </div>
          {activeUser?.uid === user.uid ? (
             <CheckCircle className="h-5 w-5 text-primary" />
          ) : (
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => handleRemoveAccount(e, user)}>
                <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive"/>
            </Button>
          )}
        </div>
      ))}
       <Separator className="my-2" />
       <Button variant="outline" className="w-full" onClick={() => navigateAndClose('/login')}>
          <LogInIcon className="mr-2 h-4 w-4" />
          Use another account
      </Button>
       <Button variant="outline" className="w-full" onClick={() => navigateAndClose('/register')}>
          <UserPlus className="mr-2 h-4 w-4" />
          Create new account
      </Button>
    </div>
  );
  
  const renderNoUsers = () => (
    <div className="flex flex-col gap-3">
        <p className="text-center text-sm text-muted-foreground">No accounts found. Please log in or register.</p>
        <Button onClick={() => navigateAndClose('/login')} className="w-full">
            <LogInIcon className="mr-2 h-4 w-4" /> Sign in
        </Button>
        <Button onClick={() => navigateAndClose('/register')} variant="outline" className="w-full">
            <UserPlus className="mr-2 h-4 w-4" /> Create an account
        </Button>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {activeUser ? (
            <Avatar className="cursor-pointer h-9 w-9">
                <AvatarImage src={activeUser.photoURL || undefined} alt={activeUser.displayName || "User"} />
                <AvatarFallback>{getInitials(activeUser.displayName)}</AvatarFallback>
            </Avatar>
        ) : (
            <Button variant="outline">
                <User className="mr-2 h-4 w-4"/>
                Sign In
            </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center font-headline text-2xl">
            {userList.length > 0 ? "Choose an account" : "Get Started"}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2">
            {userList.length > 0 ? renderUserList() : renderNoUsers()}
        </div>
        {activeUser && (
             <DialogFooter className="border-t pt-4">
                 <Button onClick={handleSignOut} variant="ghost" className="w-full text-muted-foreground hover:bg-transparent">
                     <LogOut className="mr-2 h-4 w-4" /> Sign out from current account
                 </Button>
             </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
