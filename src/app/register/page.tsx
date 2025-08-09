
"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Mail, KeyRound, User as UserIcon, Camera } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirebase } from "@/hooks/use-firebase";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";

const registerSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  profilePicture: z.any().optional(),
});

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');
  const firebase = useFirebase();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: "", email: "", password: "" },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      form.setValue("profilePicture", file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: z.infer<typeof registerSchema>) => {
    setIsLoading(true);
    if (!firebase) {
        toast({ variant: 'destructive', title: "Service not available. Please try again."})
        setIsLoading(false);
        return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(firebase.auth, data.email, data.password);
      const user = userCredential.user;

      let photoURL = "";
      
      if (data.profilePicture && IMGBB_API_KEY) {
        const formData = new FormData();
        formData.append("image", data.profilePicture);

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
          method: "POST",
          body: formData,
        });

        const imgbbResult = await response.json();

        if (imgbbResult.success) {
          photoURL = imgbbResult.data.url;
        } else {
          console.warn("ImgBB upload failed, proceeding without profile picture.", imgbbResult.error?.message);
        }
      }
      
      await updateProfile(user, {
        displayName: data.username,
        photoURL: photoURL,
      });

      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        isDeveloper: false, // New users are not developers by default
      };
      
      // Set as active user
      localStorage.setItem('user', JSON.stringify(userData));

      // Add to user list for account switcher
      const storedUsers = localStorage.getItem("matrix_users");
      let userList = storedUsers ? JSON.parse(storedUsers) : [];
      if (!userList.some((u: any) => u.uid === user.uid)) {
        userList.push(userData);
      }
      localStorage.setItem('matrix_users', JSON.stringify(userList));

      toast({
        title: "Account Created!",
        description: "Welcome to MATRIX.",
      });

      if (redirectUrl) {
          router.push(redirectUrl);
      } else {
          router.push("/dashboard");
      }

    } catch (error: any) {
      console.error("Registration error", error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!firebase) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="min-h-screen w-full font-body">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>

      <header className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 md:p-6">
        <Link href="/">
          <h1 className="text-2xl font-bold font-headline text-primary">
            MATRIX
          </h1>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex min-h-screen w-full items-center justify-center p-4">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
        <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
            <CardDescription>Join MATRIX to access the next generation of tech infrastructure.</CardDescription>
          </CardHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="profilePicture"
                  render={() => (
                    <FormItem className="flex flex-col items-center">
                      <Avatar className="h-24 w-24 mb-2">
                        <AvatarImage src={avatarPreview || undefined} alt="Profile Preview" />
                        <AvatarFallback>
                            <UserIcon className="h-10 w-10 text-muted-foreground"/>
                        </AvatarFallback>
                      </Avatar>
                      <FormControl>
                        <Button asChild variant="outline" size="sm">
                          <label className="cursor-pointer">
                            <Camera className="mr-2 h-4 w-4" />
                            Upload Photo
                            <Input type="file" accept="image/*" className="sr-only" onChange={handleFileChange} />
                          </label>
                        </Button>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>Username</FormLabel>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input placeholder="Your username" className="pl-10" {...field} />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                         <FormLabel>Email</FormLabel>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input placeholder="name@example.com" className="pl-10" {...field} />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                         <FormLabel>Password</FormLabel>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input type="password" placeholder="••••••••" className="pl-10" {...field} />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
                <p className="text-sm text-muted-foreground">
                  Already have an account?{" "}
                   <Link href={`/login${redirectUrl ? `?redirect=${redirectUrl}`: ''}`} className="text-primary hover:underline">
                    Log In
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Form>
        </Card>
        </motion.div>
      </main>
    </div>
  );
}
