
"use client"
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Layers, Puzzle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import { useEffect, useState } from "react";

export default function DeveloperPage() {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

  return (
    <div className="min-h-screen w-full font-body bg-background text-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,transparent_0.5px)] [background-size:32px_32px]"></div>

      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 md:p-6 bg-background/80 backdrop-blur-sm">
        <Link href="/">
          <h1 className="text-2xl font-bold font-headline text-primary">
            MTX / DEV
          </h1>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4">
        <section className="flex flex-col items-center justify-center min-h-screen text-center pt-24 pb-12">
          <h2 className="text-4xl md:text-6xl font-headline font-bold mb-4 tracking-tighter">
            Build on the Future of Infrastructure.
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Leverage the power and scale of MATRIX to build your next big idea. Our robust APIs and developer-first tools make integration seamless.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link href="/developer/login">
              <Button size="lg" className="font-bold">
                Developer Login <ArrowRight />
              </Button>
            </Link>
            <Link href="/developer/docs">
              <Button size="lg" variant="outline">Read the Docs</Button>
            </Link>
          </div>
          <div className="mt-16 w-full max-w-5xl">
            <div className="relative rounded-xl border bg-card p-4 shadow-2xl shadow-primary/10">
               <Image 
                src="https://placehold.co/1200x600.png"
                data-ai-hint="futuristic code interface"
                alt="MATRIX API Preview"
                width={1200}
                height={600}
                className="rounded-lg"
              />
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Zap className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Powerful APIs</h3>
                <p className="text-muted-foreground">Access all of MATRIX's core features through our simple and powerful REST APIs.</p>
              </div>
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Layers className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Scalable Infrastructure</h3>
                <p className="text-muted-foreground">Build on the same reliable and scalable infrastructure that powers MATRIX.</p>
              </div>
              <div className="flex flex-col items-center p-6 rounded-lg">
                <div className="p-4 bg-primary/10 rounded-full mb-4">
                  <Puzzle className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Easy Integration</h3>
                <p className="text-muted-foreground">Get up and running in minutes with our comprehensive documentation and SDKs.</p>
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
