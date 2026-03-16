import { motion } from "framer-motion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ChevronRight, Lightbulb, MapPin, Route, Settings, 
  ShieldAlert, Trash2, TreePine, Clock, Users, ArrowRight
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useGetComplaints } from "@workspace/api-client-react";

const CATEGORIES = [
  { name: "Pothole & Roads", icon: Route, color: "bg-orange-100 text-orange-600" },
  { name: "Street Lighting", icon: Lightbulb, color: "bg-yellow-100 text-yellow-600" },
  { name: "Waste & Garbage", icon: Trash2, color: "bg-emerald-100 text-emerald-600" },
  { name: "Public Parks", icon: TreePine, color: "bg-green-100 text-green-600" },
  { name: "Traffic Signals", icon: Settings, color: "bg-blue-100 text-blue-600" },
  { name: "Safety Issues", icon: ShieldAlert, color: "bg-red-100 text-red-600" },
  { name: "Others", icon: ChevronRight, color: "bg-gray-100 text-gray-600" },
];

export default function Home() {
  const { data: featuredReports } = useGetComplaints({ limit: 3 });

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-green-900/60 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center text-white mt-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold font-display leading-tight mb-6"
          >
            Shape The Future <br/>Of Your City
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-xl md:text-2xl text-green-50 max-w-3xl mx-auto mb-10 text-balance"
          >
            Report public infrastructure issues instantly. Connect with municipal departments to fix problems faster and build a better community together.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/signup">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-green font-semibold w-full sm:w-auto">
                Get Started
              </Button>
            </Link>
            <Link href="/reports">
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white border-white/30 backdrop-blur-sm w-full sm:w-auto">
                View Reports
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              A simple, transparent process from reporting an issue to getting it resolved.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-border z-0"></div>
            
            {[
              { title: "Report Issue", desc: "Snap a photo, add details, and submit the complaint through our app.", icon: MapPin },
              { title: "Department Receives", desc: "The relevant municipal department gets notified and assigns an engineer.", icon: Users },
              { title: "Issue Resolved", desc: "Track progress in real-time until the issue is officially closed.", icon: Clock }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-white border-4 border-primary/20 flex items-center justify-center mb-6 shadow-xl shadow-primary/10">
                  <step.icon className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Browse by Category</h2>
              <p className="text-muted-foreground text-lg">Select a category to view or report specific issues.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {CATEGORIES.map((cat, i) => (
              <Link key={i} href={`/reports?category=${cat.name}`}>
                <Card className="hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 cursor-pointer overflow-hidden group">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className={`w-16 h-16 rounded-2xl ${cat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <cat.icon className="h-8 w-8" />
                    </div>
                    <span className="font-semibold text-sm">{cat.name}</span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Reports */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Recent Reports</h2>
              <p className="text-muted-foreground text-lg">See what citizens are reporting in your area.</p>
            </div>
            <Link href="/reports" className="hidden md:flex text-primary font-semibold hover:underline items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredReports?.complaints?.map((report) => (
              <Card key={report.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                <div className="aspect-video w-full bg-muted relative">
                  {report.imageUrl ? (
                    <img src={report.imageUrl} alt={report.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary">
                      <MapPin className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur-sm text-foreground text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                      {report.category}
                    </span>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-xl mb-2 line-clamp-1">{report.title}</h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{report.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate max-w-[120px]">{report.location}</span>
                    </div>
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">
                      {report.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {(!featuredReports || featuredReports.complaints.length === 0) && (
              [1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-muted rounded-2xl h-[350px]"></div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-secondary/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Frequently Asked Questions</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full bg-card rounded-2xl shadow-sm border p-4">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left font-semibold text-lg">How quickly are issues resolved?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Resolution times vary depending on the severity and type of issue. Potholes and streetlights are typically addressed within 48-72 hours, while larger infrastructure issues may take longer. You'll receive real-time updates via the app.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left font-semibold text-lg">Can I report anonymously?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Yes, you have the option to keep your identity private when submitting a report, though creating an account allows you to track the progress of your specific complaint.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left font-semibold text-lg">What areas do you cover?</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-base">
                Currently, Voiceful operates within the main metropolitan boundaries. Check our map feature to see active municipal zones.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* CTA / Contact */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/5"></div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to make a difference?</h2>
          <p className="text-xl text-muted-foreground mb-10">
            Join thousands of citizens who are actively improving their neighborhoods.
          </p>
          <Link href="/signup">
            <Button size="lg" className="h-14 px-10 text-lg rounded-full shadow-lg shadow-primary/25 font-semibold">
              Create an Account Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
