
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, User as UserIcon, Camera, Save, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useFirebase } from "@/hooks/use-firebase";
import { updateProfile } from "firebase/auth";

type UserData = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
};

const profileSchema = z.object({
  username: z.string().min(3, { message: "Username must be at least 3 characters." }),
  profilePicture: z.any().optional(),
});

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const firebase = useFirebase();


  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: "" },
  });

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser: UserData = JSON.parse(storedUser);
        setUser(parsedUser);
        form.setValue("username", parsedUser.displayName || "");
        setAvatarPreview(parsedUser.photoURL);
      } else {
        router.push("/login");
      }
    } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem("user");
        router.push("/login");
    }
  }, [router, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      form.setValue("profilePicture", file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data: z.infer<typeof profileSchema>) => {
    setIsLoading(true);
    if (!firebase || !firebase.auth.currentUser) {
        toast({ variant: 'destructive', title: 'Not authenticated!'});
        setIsLoading(false);
        return;
    }
    
    try {
      let photoURL = user?.photoURL || "";
      
      if (data.profilePicture && data.profilePicture instanceof File && IMGBB_API_KEY) {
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
          throw new Error(imgbbResult.error?.message || "Image upload failed.");
        }
      }
      
      await updateProfile(firebase.auth.currentUser, {
        displayName: data.username,
        photoURL: photoURL,
      });

      const updatedUserData = {
        ...user,
        displayName: data.username,
        photoURL: photoURL,
      };
      localStorage.setItem('user', JSON.stringify(updatedUserData));
      setUser(updatedUserData as UserData);

      toast({
        title: "Profile Updated!",
        description: "Your information has been saved.",
      });

    } catch (error: any) {
      console.error("Profile update error", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name: string | null | undefined) => {
    return name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
      : "?";
  };
  
  if (!firebase) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background font-body p-4">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
        >
        <Card className="w-full shadow-2xl shadow-primary/10">
          <CardHeader>
            <div className="flex items-center gap-4">
                 <Link href="/dashboard">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <CardTitle className="font-headline text-2xl">Edit Profile</CardTitle>
                    <CardDescription>Update your account details.</CardDescription>
                </div>
            </div>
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
                 <FormItem>
                    <FormLabel>Email</FormLabel>
                    <Input placeholder="name@example.com" className="pl-10" value={user?.email || ""} disabled />
                </FormItem>
                
              </CardContent>
              <CardFooter>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
        </motion.div>
    </div>
  );
}
