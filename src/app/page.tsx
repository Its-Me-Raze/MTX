
"use client"
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRight, Cpu, Server, ShieldCheck, Code } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { AccountDialog } from "@/components/account-dialog";
import { useEffect, useState } from "react";

export default function Home() {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

  return (
    <div className="min-h-screen w-full font-body bg-background text-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,transparent_0.5px)] [background-size:32px_32px]"></div>
      
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 md:p-6 bg-background/80 backdrop-blur-sm">
        <h1 className="text-2xl font-bold font-headline text-primary">
          MATRIX
        </h1>
        <div className="flex items-center gap-2">
          <AccountDialog />
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4">
        <section className="flex flex-col items-center justify-center min-h-screen text-center pt-24 pb-12">
          <h2 className="text-4xl md:text-6xl font-headline font-bold mb-4 tracking-tighter">
            The Future of Infrastructure is Here.
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            MATRIX provides unparalleled hosting solutions for developers and businesses. Experience high-performance, and scalable infrastructure designed for the next generation of applications.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/register">
              <Button size="lg" className="font-bold">
                Get Started <ArrowRight />
              </Button>
            </Link>
            <Link href="/developer">
              <Button size="lg" variant="outline">
                Matrix for Developers
              </Button>
            </Link>
          </div>
          <div className="mt-16 w-full max-w-5xl">
            <div className="relative rounded-xl border bg-card shadow-2xl shadow-primary/10">
              <Image 
                src="https://placehold.co/1200x600.png"
                data-ai-hint="technology infrastructure"
                alt="MATRIX Dashboard Preview"
                width={1200}
                height={600}
                className="rounded-xl"
              />
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Cpu className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">High-Performance</h3>
                <p className="text-muted-foreground">Our global network ensures your applications have a seamless, low-latency experience, no matter where your users are.</p>
              </div>
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Server className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Scalable Servers</h3>
                <p className="text-muted-foreground">Instantly deploy and scale your application servers with our powerful and intuitive control panel.</p>
              </div>
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <ShieldCheck className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">DDoS Protection</h3>
                <p className="text-muted-foreground">State-of-the-art security to keep your servers online and your community safe from attacks.</p>
              </div>
            </div>
        </section>
      </main>

      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {currentYear} MATRIX. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
