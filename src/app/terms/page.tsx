
"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleDateString());

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
        setLastUpdated(new Date().toLocaleDateString());
    }, []);

  return (
    <div className="min-h-screen w-full font-body bg-background text-foreground">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,transparent_0.5px)] [background-size:32px_32px]"></div>

      <header className="sticky top-0 left-0 right-0 z-50 flex items-center justify-between p-4 md:p-6 bg-background/80 backdrop-blur-sm border-b">
        <Link href="/">
          <h1 className="text-2xl font-bold font-headline text-primary">
            MATRIX
          </h1>
        </Link>
        <Link href="/developer">
            <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Developer Portal
            </Button>
        </Link>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-4xl mx-auto prose dark:prose-invert">
          <h1 className="text-4xl font-headline font-bold mb-6">Terms and Conditions</h1>
          <p className="lead">
            Welcome to MATRIX. These terms and conditions outline the rules and regulations for the use of MATRIX's Website, located at matrix.example.com.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing this website we assume you accept these terms and conditions. Do not continue to use MATRIX if you do not agree to take all of the terms and conditions stated on this page.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">2. Developer Accounts</h2>
          <p>
            When you create a developer account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">3. Use License</h2>
          <p>
            Permission is granted to temporarily download one copy of the materials on MATRIX's website for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul>
            <li>modify or copy the materials;</li>
            <li>use the materials for any commercial purpose, or for any public display (commercial or non-commercial);</li>
            <li>attempt to decompile or reverse engineer any software contained on MATRIX's website;</li>
            <li>remove any copyright or other proprietary notations from the materials; or</li>
            <li>transfer the materials to another person or "mirror" the materials on any other server.</li>
          </ul>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">4. Limitations</h2>
          <p>
            In no event shall MATRIX or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on MATRIX's website, even if MATRIX or a MATRIX authorized representative has been notified orally or in writing of the possibility of such damage.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">5. Governing Law</h2>
          <p>
            These terms and conditions are governed by and construed in accordance with the laws of our jurisdiction and you irrevocably submit to the exclusive jurisdiction of the courts in that State or location.
          </p>
          
          <p className="mt-8 text-sm text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>
      </main>

       <footer className="py-8 border-t mt-12">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {currentYear} MATRIX. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
