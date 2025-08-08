"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, CheckCircle, Mail, KeyRound, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const emailSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

const otpSchema = z.object({
  otp: z.string().min(6, { message: "Your one-time password must be 6 characters." }),
});

type Step = "email" | "otp" | "success";

export function AuthForm() {
  const [step, setStep] = useState<Step>("email");
  const [userEmail, setUserEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const onEmailSubmit = async (data: z.infer<typeof emailSchema>) => {
    setIsLoading(true);
    setUserEmail(data.email);

    // Simulate sending OTP
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    toast({
      title: "OTP Sent",
      description: `A one-time password has been sent to ${data.email}.`,
    });

    setStep("otp");
    setIsLoading(false);
  };

  const onOtpSubmit = async (data: z.infer<typeof otpSchema>) => {
    setIsLoading(true);

    // Simulate verifying OTP
    await new Promise((resolve) => setTimeout(resolve, 1500));

    if (data.otp === "123456") { // Mock OTP
      toast({
        title: "Success!",
        description: "You have been successfully verified.",
      });
      setStep("success");
    } else {
      toast({
        variant: "destructive",
        title: "Invalid OTP",
        description: "The OTP you entered is incorrect. Please try again.",
      });
      otpForm.reset();
    }
    
    setIsLoading(false);
  };
  
  const handleSuccess = () => {
    router.push("/dashboard");
  }

  const cardVariants = {
    initial: { opacity: 0, y: 20 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -20 },
  };

  const transition = {
    type: "spring",
    stiffness: 300,
    damping: 25,
  };

  return (
    <Card className="w-full max-w-md shadow-2xl shadow-primary/10 overflow-hidden">
      <AnimatePresence mode="wait">
        {step === "email" && (
          <motion.div key="email" initial="initial" animate="in" exit="out" variants={cardVariants} transition={transition}>
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-2xl">Welcome to Eclipse</CardTitle>
              <CardDescription>Enter your email to receive a login code.</CardDescription>
            </CardHeader>
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(onEmailSubmit)}>
                <CardContent>
                  <FormField
                    control={emailForm.control}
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
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Code
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </motion.div>
        )}

        {step === "otp" && (
           <motion.div key="otp" initial="initial" animate="in" exit="out" variants={cardVariants} transition={transition}>
            <CardHeader className="text-center">
              <CardTitle className="font-headline text-2xl">Check your inbox</CardTitle>
              <CardDescription>
                We've sent a 6-digit code to <span className="font-semibold text-foreground">{userEmail}</span>.
              </CardDescription>
            </CardHeader>
             <Form {...otpForm}>
              <form onSubmit={otpForm.handleSubmit(onOtpSubmit)}>
                <CardContent className="space-y-4">
                  <FormField
                    control={otpForm.control}
                    name="otp"
                    render={({ field }) => (
                      <FormItem>
                        <div className="relative">
                           <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <FormControl>
                            <Input placeholder="••••••" className="pl-10 text-center tracking-[0.5em]" {...field} />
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
                    Verify
                  </Button>
                  <Button variant="ghost" className="w-full" onClick={() => { setStep("email"); otpForm.reset(); emailForm.reset(); }}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
                  </Button>
                </CardFooter>
              </form>
            </Form>
           </motion.div>
        )}

        {step === "success" && (
          <motion.div key="success" initial="initial" animate="in" exit="out" variants={cardVariants} transition={transition}>
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                    <CheckCircle className="h-12 w-12 text-primary" />
                </div>
            </CardHeader>
            <CardContent className="text-center">
              <CardTitle className="font-headline text-2xl mb-2">Verification Successful</CardTitle>
              <CardDescription>You will be redirected to your dashboard.</CardDescription>
            </CardContent>
            <CardFooter>
                <Button className="w-full" onClick={handleSuccess}>
                    Go to Dashboard
                </Button>
            </CardFooter>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
