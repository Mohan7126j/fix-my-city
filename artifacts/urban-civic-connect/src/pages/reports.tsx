import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetComplaints } from "@workspace/api-client-react";
import { Search, MapPin, MessageSquare, ThumbsUp, Share2, Filter, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const CATEGORIES = ["All", "Roads", "Lighting", "Waste", "Transport", "Parks", "Safety", "Others"];

export default function Reports() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useGetComplaints({
    category: activeCategory !== "All" ? activeCategory : undefined,
    limit: 20
  });

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Mobile-only map toggle button could go here */}

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Side - Feed */}
        <div className="w-full lg:w-3/5 xl:w-1/2 h-full overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">
          
          <div className="mb-8 space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Community Reports</h1>
            
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search by keyword, location..." 
                  className="pl-10 h-12 rounded-xl bg-muted/50 border-none text-base"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button variant="outline" className="h-12 w-12 p-0 rounded-xl">
                <Filter className="h-5 w-5" />
              </Button>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2 pb-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat 
                      ? "bg-primary text-primary-foreground shadow-sm" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6 pb-20">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : data?.complaints?.length === 0 ? (
              <div className="text-center p-12 border border-dashed rounded-2xl">
                <MapPin className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-1">No reports found</h3>
                <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
              </div>
            ) : (
              data?.complaints?.filter(c => c.title.toLowerCase().includes(search.toLowerCase()) || c.location.toLowerCase().includes(search.toLowerCase())).map((report) => (
                <Card key={report.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-0">
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-3 items-center">
                          <Avatar>
                            <AvatarImage src={report.userAvatar || ""} />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">
                              {report.userName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{report.userName}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">
                          {report.category}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-bold mb-2">{report.title}</h3>
                      <p className="text-muted-foreground mb-4">{report.description}</p>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-lg mb-4">
                        <MapPin className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate">{report.location}</span>
                      </div>
                    </div>
                    
                    {report.imageUrl && (
                      <div className="w-full aspect-video bg-muted relative">
                        <img src={report.imageUrl} alt="Report attachment" className="w-full h-full object-cover" />
                      </div>
                    )}
                    
                    <div className="border-t px-5 py-3 flex gap-6 text-muted-foreground">
                      <button className={`flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors ${report.isLiked ? 'text-primary' : ''}`}>
                        <ThumbsUp className="h-5 w-5" /> 
                        {report.likesCount > 0 && <span>{report.likesCount}</span>}
                        Like
                      </button>
                      <button className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
                        <MessageSquare className="h-5 w-5" /> 
                        {report.commentsCount > 0 && <span>{report.commentsCount}</span>}
                        Comment
                      </button>
                      <button className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors ml-auto">
                        <Share2 className="h-5 w-5" /> Share
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Right Side - Map */}
        <div className="hidden lg:block w-2/5 xl:w-1/2 h-full bg-muted relative border-l">
          <img 
            src={`${import.meta.env.BASE_URL}images/map-placeholder.png`} 
            alt="Map view" 
            className="w-full h-full object-cover"
          />
          {/* Mock Interactive Map Elements */}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg border">
            <h4 className="font-semibold text-sm mb-2">Map Legend</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div> Critical</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)]"></div> Pending</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div> In Progress</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
