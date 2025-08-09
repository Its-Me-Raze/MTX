
"use client"

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function DocsPage() {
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
        <Link href="/developer">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-primary">
              MATRIX / Docs
            </h1>
          </div>
        </Link>
        <div className="flex items-center gap-4">
            <Link href="/developer/dashboard">
                <Button variant="outline">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Button>
            </Link>
            <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-4xl mx-auto prose dark:prose-invert">
          <h1 className="text-4xl font-headline font-bold mb-6">MATRIX Login Integration</h1>
          <p className="lead">
            Follow these steps to integrate MATRIX's secure authentication into your application. It's designed to be as straightforward as possible, similar to other OAuth2 providers.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">Step 1: Redirect to Authorization URL</h2>
          <p>
            First, your application needs to redirect the user to the MATRIX authorization endpoint. You'll include your `client_id`, a `redirect_uri` (which must be registered in your app settings), the `response_type`, and the desired `scope`.
          </p>
          <pre><code>
{`GET https://YOUR_DOMAIN/oauth/authorize?
  client_id=YOUR_CLIENT_ID
  &redirect_uri=YOUR_REDIRECT_URI
  &response_type=code
  &scope=identify+email`}
          </code></pre>
          <p>
              The `scope` parameter is a space-delimited list of permissions your app is requesting. `identify` gives you access to the user's basic information (username, avatar), and `email` provides their email address.
          </p>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">Step 2: User Authorizes Application</h2>
          <p>
            The user will be prompted to log into their MATRIX account (if they aren't already) and authorize your application to access the information defined in the `scope`.
          </p>
          
          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">Step 3: Exchange Code for Token</h2>
          <p>
            After authorization, MATRIX will redirect the user back to your `redirect_uri` with an authorization `code` in the query parameters. Your server must then exchange this code for an access token by making a POST request to the token endpoint.
          </p>
          <p className="text-sm text-muted-foreground">
            Note: This request must be made from your server, as it includes your client secret.
          </p>
           <pre><code>
{`POST https://YOUR_API_DOMAIN/oauth/token
Content-Type: application/x-www-form-urlencoded

client_id=YOUR_CLIENT_ID
&client_secret=YOUR_CLIENT_SECRET
&grant_type=authorization_code
&code=THE_CODE_FROM_REDIRECT
&redirect_uri=YOUR_REDIRECT_URI`}
          </code></pre>
          <p>A successful response will return a JSON object containing the access token:</p>
           <pre><code>
{`{
  "access_token": "a_secure_access_token",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "identify email"
}`}
          </code></pre>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">Step 4: Fetch User Data</h2>
          <p>
            With the `access_token`, you can now make authenticated requests to the MATRIX API to fetch the user's information.
          </p>
          <pre><code>
{`GET https://YOUR_API_DOMAIN/users/@me
Authorization: Bearer THE_ACCESS_TOKEN`}
          </code></pre>
          <p>The API will return the user's profile data:</p>
          <pre><code>
{`{
  "uid": "user_id_string",
  "displayName": "Username",
  "email": "user@example.com",
  "photoURL": "https://url.to/user/avatar.png"
}`}
          </code></pre>

          <h2 className="text-2xl font-headline font-bold mt-8 mb-4">Congratulations!</h2>
          <p>And that's it! You've successfully integrated MATRIX Login into your application.</p>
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
