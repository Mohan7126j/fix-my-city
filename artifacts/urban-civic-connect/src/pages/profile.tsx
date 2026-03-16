import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MapPin, Calendar, Edit3 } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { useGetMyComplaints } from "@workspace/api-client-react";
import { getAuthHeaders } from "@/lib/utils";

export default function Profile() {
  const { user } = useAuth();
  
  const { data: myData } = useGetMyComplaints({}, {
    request: { headers: getAuthHeaders() },
    query: { enabled: !!user }
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Cover Photo */}
      <div className="h-64 md:h-80 w-full relative">
        <img 
          src={`${import.meta.env.BASE_URL}images/profile-cover.png`} 
          alt="Cover" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Info Header */}
        <div className="relative -mt-20 sm:-mt-24 mb-8 flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8">
          <div className="relative group">
            <Avatar className="w-32 h-32 sm:w-40 sm:h-40 border-4 border-background shadow-xl bg-muted">
              <AvatarImage src={user.avatarUrl || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&fit=crop`} />
              <AvatarFallback className="text-4xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <button className="absolute bottom-2 right-2 p-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-colors">
              <Edit3 className="h-4 w-4" />
            </button>
          </div>
          
          <div className="flex-1 text-center sm:text-left mb-2 sm:mb-6">
            <h1 className="text-3xl font-bold text-foreground sm:text-white drop-shadow-sm">{user.name}</h1>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 mt-2 text-muted-foreground sm:text-green-50 font-medium">
              <span className="flex items-center justify-center sm:justify-start gap-1">
                <MapPin className="h-4 w-4" /> {user.city || "Metropolis"}
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="flex items-center justify-center sm:justify-start gap-1">
                <Calendar className="h-4 w-4" /> Joined {format(new Date(user.createdAt), 'MMMM yyyy')}
              </span>
            </div>
          </div>
          
          <div className="mb-2 sm:mb-6">
            <Link href="/settings">
              <Button variant="outline" className="bg-background/80 backdrop-blur-sm shadow-sm border-border">
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Sidebar - Bio & Stats */}
          <div className="space-y-6">
            <Card className="shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">About</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                  {user.bio || "Passionate citizen dedicated to improving local infrastructure and keeping our neighborhood clean and safe."}
                </p>
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Reports Submitted</span>
                    <span className="font-bold">{myData?.total || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Resolved Issues</span>
                    <span className="font-bold text-green-600">{myData?.resolvedCount || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Main Area - Tabs */}
          <div className="md:col-span-2">
            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent mb-6 space-x-6">
                <TabsTrigger value="posts" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base">My Reports</TabsTrigger>
                <TabsTrigger value="likes" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base">Liked</TabsTrigger>
                <TabsTrigger value="comments" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 pb-3 text-base">Comments</TabsTrigger>
              </TabsList>
              
              <TabsContent value="posts" className="space-y-4">
                {myData?.complaints?.length === 0 ? (
                  <div className="text-center p-12 bg-muted/30 rounded-2xl border border-dashed">
                    <p className="text-muted-foreground">You haven't submitted any reports yet.</p>
                    <Link href="/my-report">
                      <Button className="mt-4">Create Report</Button>
                    </Link>
                  </div>
                ) : (
                  myData?.complaints?.map((report) => (
                    <Card key={report.id} className="shadow-sm">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-lg">{report.title}</h4>
                          <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">
                            {report.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{report.description}</p>
                        <div className="text-xs text-muted-foreground flex gap-4">
                          <span>{format(new Date(report.createdAt), 'MMM dd, yyyy')}</span>
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3"/> {report.location}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="likes">
                <div className="text-center p-12 text-muted-foreground border rounded-2xl">
                  No liked reports yet.
                </div>
              </TabsContent>
              
              <TabsContent value="comments">
                <div className="text-center p-12 text-muted-foreground border rounded-2xl">
                  No comments yet.
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
        </div>
      </div>
    </div>
  );
}
