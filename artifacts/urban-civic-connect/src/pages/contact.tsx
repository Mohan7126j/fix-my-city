import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MapPin, Mail, Phone, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { useSendContactMessage } from "@workspace/api-client-react";

const contactSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  message: z.string().min(10, "Message is too short"),
});

type ContactForm = z.infer<typeof contactSchema>;

export default function Contact() {
  const { toast } = useToast();
  
  const form = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { fullName: "", email: "", message: "" }
  });

  const { mutate: sendMessage, isPending } = useSendContactMessage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Message Sent", description: "We will get back to you shortly." });
        form.reset();
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to send message." });
      }
    }
  });

  const onSubmit = (data: ContactForm) => {
    sendMessage({ data });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary/5 py-16 lg:py-24 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-display text-foreground mb-4">Contact Us</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have questions about the platform or need to reach municipal support? Fill out the form below and our team will be in touch.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Form */}
          <div>
            <h2 className="text-2xl font-bold mb-8">Send us a message</h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName" 
                    placeholder="John Doe" 
                    className="h-12 bg-muted/50"
                    {...form.register("fullName")}
                  />
                  {form.formState.errors.fullName && <p className="text-xs text-destructive">{form.formState.errors.fullName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="john@example.com" 
                    className="h-12 bg-muted/50"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Your Message</Label>
                <Textarea 
                  id="message" 
                  placeholder="How can we help you?" 
                  className="min-h-[160px] bg-muted/50 resize-none"
                  {...form.register("message")}
                />
                {form.formState.errors.message && <p className="text-xs text-destructive">{form.formState.errors.message.message}</p>}
              </div>

              <Button type="submit" size="lg" className="h-12 px-8 font-semibold shadow-green" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Send Message"}
              </Button>
            </form>
          </div>

          {/* Contact Info & Map */}
          <div className="space-y-8">
            <div className="bg-card border shadow-sm rounded-2xl p-8 space-y-6">
              <h3 className="text-xl font-bold">Get in Touch</h3>
              
              <div className="flex items-start gap-4 text-muted-foreground">
                <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Head Office</p>
                  <p>123 Civic Center Plaza<br />Metropolis, ST 12345</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 text-muted-foreground">
                <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                  <Mail className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Email</p>
                  <p>support@voiceful.city</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 text-muted-foreground">
                <div className="p-3 bg-primary/10 rounded-xl text-primary shrink-0">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Phone</p>
                  <p>+1 (555) 123-4567<br/><span className="text-sm">Mon-Fri 9am - 5pm</span></p>
                </div>
              </div>
            </div>

            <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-sm border relative">
               <img 
                src={`${import.meta.env.BASE_URL}images/map-placeholder.png`} 
                alt="Map location" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
