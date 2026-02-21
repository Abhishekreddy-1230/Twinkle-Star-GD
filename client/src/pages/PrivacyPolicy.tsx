import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";

export default function PrivacyPolicy() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-24 min-h-screen">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto"
        >
          <div className="bg-card/50 backdrop-blur-xl border border-gold/20 p-12 rounded-2xl shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-gold/5 opacity-50" />
            
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 text-gradient-gold">Privacy Policy</h1>
              <div className="h-[1px] w-24 bg-gold/50 mb-8" />
              <p className="text-muted-foreground/80 mb-12 font-sans italic">Effective Date: February 17, 2026</p>
              
              <div className="space-y-12 text-foreground/90 leading-[1.8] font-sans">
                <section>
                  <p className="text-lg">TwinkleStar Gold & Diamonds ("we", "our", "us") values your trust and is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and safeguard your personal information when you visit or make a purchase from <span className="text-gold">www.twinklestargd.com</span>.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">1. Information We Collect</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p>We may collect the following information:</p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Full Name
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Contact Number
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Email Address
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Shipping & Billing Address
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Payment Information
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                      Order History
                    </li>
                  </ul>
                  <p className="mt-6 italic text-sm text-gold/60">We do NOT store complete card details.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">2. How We Use Your Information</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <ul className="space-y-4 text-muted-foreground">
                    <li>• Process and fulfill orders seamlessly</li>
                    <li>• Provide dedicated customer support</li>
                    <li>• Send order confirmations and logistical updates</li>
                    <li>• Improve website performance and user experience</li>
                    <li>• Prevent fraud and ensure secure transactions</li>
                  </ul>
                  <p className="mt-4 text-foreground">We do not sell your personal data to third parties.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">3. Cookies & Tracking</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">Our website may use cookies to improve user experience, store cart information, and analyze traffic behavior. You can disable cookies through your browser settings.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">4. Information Sharing</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">We may share your information only with payment service providers, shipping/logistics partners, or when required by law. All partners are required to maintain strict confidentiality.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">5. Data Security</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">We implement industry-standard security measures to protect your personal data. However, no online transmission is 100% secure, and users provide information at their own risk.</p>
                </section>

                <section className="bg-gold/5 p-8 rounded-xl border border-gold/10">
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">Contact Information</h2>
                  <div className="space-y-2 text-sm text-foreground/80">
                    <p className="font-bold text-lg text-foreground">TwinkleStar Gold & Diamonds</p>
                    <p>Flat No 103 My Adobe The Sirius,</p>
                    <p>Suryodaya Colony, Bandlaguda Jagir,</p>
                    <p>Rajendranagar, Hyderabad – 500086, Telangana, India</p>
                    <div className="pt-4 space-y-1">
                      <p>Phone: <span className="text-gold">9592474849</span></p>
                      <p>Alternate: <span className="text-gold">8885492229</span></p>
                      <p>Email: <span className="text-gold">twinklestargd@gmail.com</span></p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}
