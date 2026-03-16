import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRegister, RegisterInputRole } from "@workspace/api-client-react";
import { setAuthToken } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MapPin } from "lucide-react";

const signupSchema = z.object({
  name: z.string().min(2, { message: "Name is required" }),
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  allowLocation: z.boolean().default(false),
});

type SignupForm = z.infer<typeof signupSchema>;

export default function Signup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "", allowLocation: false }
  });

  const { mutate: register, isPending } = useRegister({
    mutation: {
      onSuccess: (data) => {
        setAuthToken(data.token);
        toast({ title: "Account created!", description: "Welcome to FixMyCity." });
        window.location.href = "/my-report";
      },
      onError: (error) => {
        toast({ 
          variant: "destructive", 
          title: "Signup failed", 
          description: error.message || "Could not create account. Please try again." 
        });
      }
    }
  });

  const onSubmit = (data: SignupForm) => {
    register({ 
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: "citizen" as RegisterInputRole
      } 
    });
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left side - Illustration */}
      <div className="hidden lg:flex w-1/2 bg-primary/5 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5 mix-blend-multiply pointer-events-none" />
        <div className="relative z-10 w-full max-w-lg">
          <img 
            src={`${import.meta.env.BASE_URL}images/auth-illustration.png`} 
            alt="Citizens collaborating" 
            className="w-full h-auto drop-shadow-2xl rounded-3xl"
          />
          <div className="mt-12 text-center">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">Start Making an Impact</h2>
            <p className="text-muted-foreground text-lg text-balance">
              Create an account to start reporting issues, tracking progress, and communicating directly with your municipal leaders.
            </p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2 mb-8 group">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-foreground">FixMyCity</span>
            </Link>
            
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Create an account</h1>
            <p className="text-muted-foreground mt-2">Join us to shape the future of your city.</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="John Doe" 
                  className="h-12 rounded-xl"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@example.com" 
                  className="h-12 rounded-xl"
                  {...form.register("email")}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••" 
                  className="h-12 rounded-xl"
                  {...form.register("password")}
                />
                {form.formState.errors.password && (
                  <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox 
                id="allowLocation" 
                className="rounded-md mt-1" 
                checked={form.watch("allowLocation")}
                onCheckedChange={(checked) => form.setValue("allowLocation", checked as boolean)}
              />
              <label
                htmlFor="allowLocation"
                className="text-sm font-medium leading-relaxed peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Allow access to location services to automatically tag issues accurately on the map.
              </label>
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold shadow-green" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
              Sign Up
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
}
