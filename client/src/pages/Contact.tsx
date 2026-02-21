import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function Contact() {
  return (
    <Layout>
      <div className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-card" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl animate-pulse" />
        </div>

        <div className="container relative z-10 mx-auto px-4 text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 text-gradient-gold">Get In Touch</h1>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg leading-relaxed font-sans">
              Experience the brilliance of TwinkleStar. Visit our showroom or connect with our concierge for bespoke jewelry inquiries.
            </p>
          </motion.div>
        </div>

        <div className="container relative z-10 mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-card/50 backdrop-blur-sm border border-gold/10 p-10 rounded-2xl shadow-xl"
            >
              <div className="mb-10">
                <h2 className="text-3xl font-display font-bold mb-3 text-gold">Send us a Message</h2>
                <div className="h-[1px] w-16 bg-gold/30 mb-4" />
                <p className="text-muted-foreground">Our master jewelers will respond within 24 hours.</p>
              </div>
              
              <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs uppercase tracking-widest text-gold/70 font-bold">First Name</label>
                    <Input placeholder="John" className="bg-background/50 border-gold/20 focus:border-gold h-12" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs uppercase tracking-widest text-gold/70 font-bold">Last Name</label>
                    <Input placeholder="Doe" className="bg-background/50 border-gold/20 focus:border-gold h-12" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest text-gold/70 font-bold">Email Address</label>
                  <Input type="email" placeholder="john@example.com" className="bg-background/50 border-gold/20 focus:border-gold h-12" />
                </div>
                
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest text-gold/70 font-bold">Message</label>
                  <Textarea placeholder="How can we help you today?" className="min-h-[180px] bg-background/50 border-gold/20 focus:border-gold p-4" />
                </div>
                
                <Button className="w-full bg-gold text-black hover:bg-gold-light h-14 text-lg font-bold uppercase tracking-widest transition-all duration-300 shadow-gold/20 shadow-lg">
                  Send Message
                </Button>
              </form>
            </motion.div>

            {/* Info & Map */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="space-y-12"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                <div className="space-y-4 group">
                  <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <MapPin className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-gold">Office Address</h3>
                  <p className="text-muted-foreground leading-[1.8] font-sans">
                    Flat No 103 My Adobe The Sirius,<br />
                    Suryodaya Colony, Bandlaguda Jagir,<br />
                    Rajendranagar, Hyderabad – 500086,<br />
                    Telangana, India
                  </p>
                </div>
                
                <div className="space-y-4 group">
                  <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Phone className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-gold">Concierge</h3>
                  <p className="text-muted-foreground leading-[1.8] font-sans">
                    Helpline: <span className="text-foreground">9592474849</span><br />
                    Alternate: <span className="text-foreground">8885492229</span>
                  </p>
                </div>
                
                <div className="space-y-4 group">
                  <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Mail className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-gold">Digital Inquiry</h3>
                  <p className="text-muted-foreground leading-[1.8] font-sans">
                    twinklestargd@gmail.com
                  </p>
                </div>

                <div className="space-y-4 group">
                  <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <Clock className="h-6 w-6 text-gold" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-gold">Operating Hours</h3>
                  <p className="text-muted-foreground leading-[1.8] font-sans">
                    Mon - Sat: 10:30 AM - 8:30 PM<br />
                    Sun: Appointment Only
                  </p>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="w-full h-80 bg-gold/5 rounded-2xl border border-gold/20 flex items-center justify-center relative overflow-hidden group shadow-2xl">
                <div className="absolute inset-0 bg-[url('https://maps.googleapis.com/maps/api/staticmap?center=Hyderabad&zoom=13&size=800x400&sensor=false')] bg-cover bg-center opacity-30 grayscale group-hover:grayscale-0 transition-all duration-700"></div>
                <div className="absolute inset-0 bg-black/40" />
                <Button variant="outline" className="relative z-10 bg-black/60 backdrop-blur-md text-gold border-gold/50 hover:bg-gold hover:text-black hover:border-gold h-12 px-8 uppercase tracking-widest font-bold">
                  Locate Showroom
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

