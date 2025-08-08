
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogIn as LogInIcon, UserPlus, Trash2, CheckCircle, ArrowLeft } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isDeveloper?: boolean;
};

export default function DeveloperLoginPage() {
  const [activeUser, setActiveUser] = useState<UserData | null>(null);
  const [userList, setUserList] = useState<UserData[]>([]);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem("matrix_users");
      const storedActiveUser = localStorage.getItem("user");

      if (storedUsers) {
        setUserList(JSON.parse(storedUsers));
      }

      if (storedActiveUser) {
        setActiveUser(JSON.parse(storedActiveUser));
      }
    } catch (error) {
      console.error("Failed to parse user data from localStorage", error);
      // Clear potentially corrupted data
      localStorage.removeItem("matrix_users");
      localStorage.removeItem("user");
    }
  }, []);

  const handleAccountSelect = (user: UserData) => {
    localStorage.setItem('user', JSON.stringify(user));
    if (user.isDeveloper) {
        router.push("/developer/dashboard");
    } else {
        router.push("/developer/confirm");
    }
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
    return name ? name.split(" ").map((n) => n[0]).join("").toUpperCase() : "U";
  };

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
             {user.isDeveloper && <p className="text-xs text-primary font-medium">Developer Account</p>}
          </div>
           <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => handleRemoveAccount(e, user)}>
                <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive"/>
            </Button>
        </div>
      ))}
    </div>
  );
  
  const renderNoUsers = () => (
     <p className="text-center text-sm text-muted-foreground py-4">No accounts found on this device.</p>
  );

  return (
    <div className="min-h-screen w-full font-body">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>

      <header className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 md:p-6">
        <Link href="/developer">
          <h1 className="text-2xl font-bold font-headline text-primary">
            MATRIX / Developers
          </h1>
        </Link>
        <ThemeToggle />
      </header>
      
       <main className="flex min-h-screen w-full items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
            <CardHeader>
                <CardTitle className="font-headline text-2xl text-center">Choose an account</CardTitle>
                <CardDescription className="text-center">to continue to MATRIX for Developers</CardDescription>
            </CardHeader>
            <CardContent>
                {userList.length > 0 ? renderUserList() : renderNoUsers()}
            </CardContent>
            <CardFooter className="flex flex-col gap-2 pt-6 border-t">
                <Link href="/login?redirect=/developer/confirm" className="w-full">
                    <Button variant="outline" className="w-full">
                        <LogInIcon className="mr-2 h-4 w-4" /> Use another account
                    </Button>
                </Link>
                <Link href="/register?redirect=/developer/confirm" className="w-full">
                    <Button variant="outline" className="w-full">
                        <UserPlus className="mr-2 h-4 w-4" /> Create new account
                    </Button>
                </Link>
                 <Link href="/" className="w-full pt-4">
                    <Button variant="link" className="w-full text-muted-foreground">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Go back to main site
                    </Button>
                </Link>
            </CardFooter>
        </Card>
       </main>
    </div>
  );
}
