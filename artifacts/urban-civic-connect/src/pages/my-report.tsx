import { useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { useGetMyComplaints, useCreateComplaint } from "@workspace/api-client-react";
import { getAuthHeaders, getStatusColor, getStatusLabel } from "@/lib/utils";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Clock, UploadCloud, FileText, Search, Loader2, PenSquare, Trash2, ExternalLink, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const reportSchema = z.object({
  title: z.string().min(5, "Title is too short"),
  category: z.string().min(1, "Please select a category"),
  description: z.string().min(10, "Description needs more detail"),
  location: z.string().min(5, "Location is required"),
});

type ReportForm = z.infer<typeof reportSchema>;

export default function MyReport() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { data: myData, isLoading } = useGetMyComplaints({}, {
    request: { headers: getAuthHeaders() },
    query: { enabled: !!user }
  });

  const form = useForm<ReportForm>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      title: "",
      category: "",
      description: "",
      location: ""
    }
  });

  const { mutate: createReport, isPending } = useCreateComplaint({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        toast({ title: "Report submitted successfully!" });
        form.reset();
        setImagePreview(null);
        queryClient.invalidateQueries({ queryKey: ["/api/my/complaints"] });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error submitting report" });
      }
    }
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ variant: "destructive", title: "Image must be under 5MB" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: ReportForm) => {
    createReport({ data: { ...data, imageUrl: imagePreview || undefined } });
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Column - Dashboard */}
        <div className="flex-1 space-y-8">
          
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Dashboard</h1>
              <p className="text-muted-foreground mt-1">Welcome back, {user.name.split(' ')[0]}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-none shadow-sm bg-blue-50/50">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-blue-600 font-semibold mb-1">Active Reports</p>
                    <h3 className="text-3xl font-bold text-blue-900">{myData?.activeCount || 0}</h3>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                    <FileText className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-sm bg-green-50/50">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-green-600 font-semibold mb-1">Resolved</p>
                    <h3 className="text-3xl font-bold text-green-900">{myData?.resolvedCount || 0}</h3>
                  </div>
                  <div className="p-3 bg-green-100 rounded-xl text-green-600">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-orange-50/50">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-orange-600 font-semibold mb-1">Pending Review</p>
                    <h3 className="text-3xl font-bold text-orange-900">{myData?.pendingCount || 0}</h3>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-xl text-orange-600">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Table */}
          <Card className="shadow-sm border-border overflow-hidden">
            <div className="p-6 border-b border-border flex flex-col sm:flex-row justify-between items-center gap-4">
              <h3 className="font-bold text-xl">Recent Issues</h3>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search issues..." className="pl-9 bg-muted/50 border-none" />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-12"><Checkbox /></TableHead>
                    <TableHead>Issue Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Date Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin mb-2" />
                        Loading reports...
                      </TableCell>
                    </TableRow>
                  ) : myData?.complaints?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                        No reports found. Submit your first issue on the right.
                      </TableCell>
                    </TableRow>
                  ) : (
                    myData?.complaints?.map((report) => (
                      <TableRow key={report.id} className="hover:bg-muted/30">
                        <TableCell><Checkbox /></TableCell>
                        <TableCell className="font-medium">{report.title}</TableCell>
                        <TableCell>
                          <span className="text-primary font-medium">{report.category}</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(report.status)}`}>
                            {getStatusLabel(report.status)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2 text-muted-foreground">
                            <button className="hover:text-primary transition-colors"><PenSquare className="h-4 w-4" /></button>
                            <button className="hover:text-destructive transition-colors"><Trash2 className="h-4 w-4" /></button>
                            <button className="hover:text-primary transition-colors"><ExternalLink className="h-4 w-4" /></button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        {/* Right Column - Form */}
        <div className="w-full md:w-96 lg:w-[400px]">
          <Card className="sticky top-24 shadow-xl border-primary/10">
            <CardHeader className="bg-primary/5 border-b border-border/50 pb-4">
              <CardTitle className="text-xl">New Report</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                
                {/* File Upload */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                {imagePreview ? (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-primary/20">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => { setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                      className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 border-2 border-dashed border-primary/30 rounded-xl bg-primary/5 flex flex-col items-center justify-center text-primary cursor-pointer hover:bg-primary/10 transition-colors"
                  >
                    <UploadCloud className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">Upload Photo (Optional)</span>
                    <span className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB</span>
                  </button>
                )}

                <div className="space-y-2">
                  <Label htmlFor="title">Issue Title</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g. Broken Streetlight" 
                    {...form.register("title")}
                  />
                  {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Controller
                    name="category"
                    control={form.control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Roads">Pothole & Roads</SelectItem>
                          <SelectItem value="Lighting">Street Lighting</SelectItem>
                          <SelectItem value="Waste">Waste & Garbage</SelectItem>
                          <SelectItem value="Parks">Public Parks</SelectItem>
                          <SelectItem value="Safety">Safety Issues</SelectItem>
                          <SelectItem value="Others">Others</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {form.formState.errors.category && <p className="text-xs text-destructive">{form.formState.errors.category.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location Details</Label>
                  <Input 
                    id="location" 
                    placeholder="e.g. 123 Main St, Near Park" 
                    {...form.register("location")}
                  />
                  {form.formState.errors.location && <p className="text-xs text-destructive">{form.formState.errors.location.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Provide detailed information..." 
                    className="h-24 resize-none"
                    {...form.register("description")}
                  />
                  {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
                </div>

                <Button type="submit" className="w-full font-semibold shadow-green" disabled={isPending}>
                  {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Submit Report"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        
      </div>
    </div>
  );
}
