import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useGetComplaints, useLikeComplaint, useAddComment, useGetComments } from "@workspace/api-client-react";
import { Search, MapPin, MessageSquare, ThumbsUp, Share2, Filter, Loader2, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/components/auth-provider";
import { getAuthHeaders } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

const CATEGORIES = ["All", "Roads", "Lighting", "Waste", "Parks", "Safety", "Others"];

function CommentSection({ complaintId }: { complaintId: number }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");

  const { data: comments, isLoading } = useGetComments(complaintId);

  const { mutate: addComment, isPending } = useAddComment({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        setText("");
        queryClient.invalidateQueries({ queryKey: [`/api/complaints/${complaintId}/comments`] });
        queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Failed to post comment" });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    if (!user) {
      toast({ variant: "destructive", title: "Please log in to comment" });
      return;
    }
    addComment({ id: complaintId, data: { content: text.trim() } });
  };

  return (
    <div className="border-t px-5 py-4 bg-muted/20 space-y-4">
      {isLoading ? (
        <div className="flex justify-center py-2">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : comments && comments.length > 0 ? (
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <Avatar className="w-7 h-7 shrink-0">
                <AvatarImage src={c.userAvatar || ""} />
                <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
                  {c.userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="bg-background rounded-xl px-3 py-2 text-sm shadow-sm">
                  <p className="font-semibold text-xs mb-0.5">{c.userName}</p>
                  <p className="text-muted-foreground">{c.content}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1 ml-1">
                  {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-1">No comments yet. Be the first!</p>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Avatar className="w-7 h-7 shrink-0">
            <AvatarFallback className="text-xs bg-primary/10 text-primary font-bold">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 flex gap-2">
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a comment..."
              className="resize-none h-9 min-h-0 text-sm py-1.5 rounded-xl"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <Button type="submit" size="sm" disabled={isPending || !text.trim()} className="h-9 px-3">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-center text-muted-foreground">
          <a href="/login" className="text-primary underline">Log in</a> to leave a comment.
        </p>
      )}
    </div>
  );
}

export default function Reports() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openComments, setOpenComments] = useState<number | null>(null);
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set());
  const [likeCounts, setLikeCounts] = useState<Record<number, number>>({});
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useGetComplaints({
    category: activeCategory !== "All" ? activeCategory : undefined,
    limit: 20
  });

  const { mutate: toggleLike } = useLikeComplaint({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: (result, variables) => {
        const id = variables.id as number;
        setLikedIds(prev => {
          const next = new Set(prev);
          result.liked ? next.add(id) : next.delete(id);
          return next;
        });
        setLikeCounts(prev => ({ ...prev, [id]: result.likesCount }));
        queryClient.invalidateQueries({ queryKey: ["/api/complaints"] });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Failed to like. Please log in." });
      }
    }
  });

  const handleLike = (id: number) => {
    if (!user) {
      toast({ variant: "destructive", title: "Please log in to like reports" });
      return;
    }
    toggleLike({ id });
  };

  const handleShare = (id: number, title: string) => {
    const url = `${window.location.origin}/reports?id=${id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied!", description: `"${title}" link copied to clipboard.` });
    }).catch(() => {
      toast({ title: "Share this report", description: url });
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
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
              data?.complaints
                ?.filter(c => 
                  c.title.toLowerCase().includes(search.toLowerCase()) || 
                  c.location.toLowerCase().includes(search.toLowerCase())
                )
                .map((report) => {
                  const isLiked = likedIds.has(report.id) !== undefined
                    ? likedIds.has(report.id)
                    : report.isLiked;
                  const likeCount = likeCounts[report.id] !== undefined
                    ? likeCounts[report.id]
                    : report.likesCount;
                  const commentsOpen = openComments === report.id;

                  return (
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
                          <button
                            onClick={() => handleLike(report.id)}
                            className={`flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors ${isLiked ? 'text-primary' : ''}`}
                          >
                            <ThumbsUp className={`h-5 w-5 ${isLiked ? 'fill-primary' : ''}`} />
                            {likeCount > 0 && <span>{likeCount}</span>}
                            Like
                          </button>
                          <button
                            onClick={() => setOpenComments(commentsOpen ? null : report.id)}
                            className={`flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors ${commentsOpen ? 'text-primary' : ''}`}
                          >
                            <MessageSquare className="h-5 w-5" />
                            {report.commentsCount > 0 && <span>{report.commentsCount}</span>}
                            Comment
                          </button>
                          <button
                            onClick={() => handleShare(report.id, report.title)}
                            className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors ml-auto"
                          >
                            <Share2 className="h-5 w-5" /> Share
                          </button>
                        </div>

                        {commentsOpen && <CommentSection complaintId={report.id} />}
                      </CardContent>
                    </Card>
                  );
                })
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
