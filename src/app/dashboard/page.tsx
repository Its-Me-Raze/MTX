
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(hsl(var(--muted))_0.5px,hsl(var(--background))_0.5px)] [background-size:32px_32px]"></div>
      <Card className="w-full max-w-md shadow-2xl shadow-primary/10">
        <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 rounded-full p-4 w-fit">
                <User className="h-12 w-12 text-primary" />
            </div>
        </CardHeader>
        <CardContent className="text-center">
          <CardTitle className="font-headline text-2xl mb-2">Welcome to your Dashboard</CardTitle>
          <CardDescription>You have successfully logged in. This is your protected dashboard area.</CardDescription>
        </CardContent>
        <CardFooter>
          <Link href="/" className="w-full">
            <Button variant="outline" className="w-full">
                Log Out
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
