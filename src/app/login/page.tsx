import { AuthForm } from "@/components/auth-form";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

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
        <AuthForm />
      </main>
    </div>
  );
}
