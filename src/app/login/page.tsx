
"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Mail, KeyRound } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/theme-toggle";
import { useFirebase } from "@/hooks/use-firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');
  const firebase = useFirebase();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setIsLoading(true);
    if (!firebase) {
        toast({ variant: 'destructive', title: "Service not available. Please try again."})
        setIsLoading(false);
        return;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(firebase.auth, data.email, data.password);
      const user = userCredential.user;
      
      const storedUsers = localStorage.getItem("matrix_users");
      let userList = storedUsers ? JSON.parse(storedUsers) : [];
      
      let existingUser = userList.find((u: any) => u.uid === user.uid);
      
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        isDeveloper: existingUser?.isDeveloper || false,
      };

      // Set as active user
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Update existing user data if they re-login, otherwise add them
      if (existingUser) {
        userList = userList.map((u: any) => u.uid === user.uid ? userData : u);
      } else {
        userList.push(userData);
      }
      localStorage.setItem('matrix_users', JSON.stringify(userList));

      toast({
        title: "Login Successful",
        description: `Welcome back, ${user.displayName || 'User'}!`,
      });

      if (redirectUrl) {
        router.push(redirectUrl);
      } else {
        router.push("/dashboard");
      }
      
    } catch (error: any) {
      console.error("Login error", error);
      toast({
        variant: "destructive",
        title: "Login Failed",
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to your MATRIX account.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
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
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input type="password" placeholder="Password" className="pl-10" {...field} />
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
                Log In
              </Button>
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link href={`/register${redirectUrl ? `?redirect=${redirectUrl}`: ''}`} className="text-primary hover:underline">
                  Create one
                </Link>
              </p>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </motion.div>
  );
}


export default function LoginPage() {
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
        <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin" />}>
          <LoginContent />
        </Suspense>
      </main>
    </div>
  );
}
