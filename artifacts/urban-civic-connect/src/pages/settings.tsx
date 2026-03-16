import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Bell, Lock, Smartphone, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useUpdateProfile } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  username: z.string().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  bio: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      username: user?.username || "",
      phone: user?.phone || "",
      city: user?.city || "",
      bio: user?.bio || "",
    }
  });

  const { mutate: updateProfile, isPending } = useUpdateProfile({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        toast({ title: "Profile updated successfully!" });
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "Error", description: "Could not update profile." });
      }
    }
  });

  const onSubmit = (data: ProfileForm) => {
    updateProfile({ data });
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold mb-8">Account Settings</h1>
      
      <Tabs defaultValue="account" className="flex flex-col md:flex-row gap-8">
        
        <TabsList className="flex md:flex-col h-auto bg-transparent w-full md:w-64 space-y-2 justify-start items-stretch p-0">
          <TabsTrigger value="account" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary justify-start px-4 py-3 rounded-xl border border-transparent data-[state=active]:border-primary/20">
            <User className="mr-3 h-5 w-5" /> Account Info
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary justify-start px-4 py-3 rounded-xl border border-transparent data-[state=active]:border-primary/20">
            <Bell className="mr-3 h-5 w-5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary justify-start px-4 py-3 rounded-xl border border-transparent data-[state=active]:border-primary/20">
            <Lock className="mr-3 h-5 w-5" /> Privacy & Security
          </TabsTrigger>
          <TabsTrigger value="preferences" className="data-[state=active]:bg-primary/10 data-[state=active]:text-primary justify-start px-4 py-3 rounded-xl border border-transparent data-[state=active]:border-primary/20">
            <Smartphone className="mr-3 h-5 w-5" /> App Preferences
          </TabsTrigger>
        </TabsList>

        <div className="flex-1">
          <TabsContent value="account" className="m-0">
            <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details and public profile.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" {...form.register("name")} />
                      {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input id="username" {...form.register("username")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input id="phone" {...form.register("phone")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City / Neighborhood</Label>
                      <Input id="city" {...form.register("city")} />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea 
                      id="bio" 
                      className="resize-none h-24" 
                      placeholder="Tell us a bit about yourself"
                      {...form.register("bio")} 
                    />
                  </div>

                  <div className="pt-4 flex justify-end">
                    <Button type="submit" disabled={isPending} className="shadow-green px-8">
                      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="m-0">
            <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage how we contact you regarding reports and updates.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Email Alerts</p>
                    <p className="text-sm text-muted-foreground">Receive emails when your report status changes</p>
                  </div>
                  <input type="checkbox" className="toggle-switch w-10 h-5" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Weekly Summary</p>
                    <p className="text-sm text-muted-foreground">Get a digest of civic activities in your area</p>
                  </div>
                  <input type="checkbox" className="toggle-switch w-10 h-5" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="privacy" className="m-0">
             <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle>Privacy & Security</CardTitle>
                <CardDescription>Control your password and account privacy.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Privacy settings coming soon.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences" className="m-0">
             <Card className="shadow-sm border-border">
              <CardHeader>
                <CardTitle>App Preferences</CardTitle>
                <CardDescription>Customize your app experience.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Preferences coming soon.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </div>

      </Tabs>
    </div>
  );
}
