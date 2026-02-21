import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";

export default function TermsConditions() {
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
          <div className="bg-card/50 backdrop-blur-xl border border-gold/20 p-12 rounded-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-gold/5 opacity-50" />
            
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 text-gradient-gold">Terms & Conditions</h1>
              <div className="h-[1px] w-24 bg-gold/50 mb-8" />
              
              <div className="space-y-12 text-foreground/90 leading-[1.8] font-sans">
                <section>
                  <p className="text-lg">Welcome to TwinkleStar Gold & Diamonds. By accessing this website, you agree to comply with and be bound by the following terms and conditions of use which govern our relationship with you.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">1. Use of Website</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">The content of this website is for your general information and use only. It is subject to change without notice. Unauthorized use of this website may give rise to a claim for damages.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">2. Product Pricing & Market Fluctuations</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">Due to the fluctuating nature of gold and diamond markets, prices are subject to change without prior notice. We reserve the right to cancel orders in case of manifest pricing errors or technical glitches.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">3. Intellectual Property</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">This website contains material which is owned by or licensed to us. This material includes, but is not limited to, the design, layout, look, appearance and graphics. Reproduction is prohibited other than in accordance with the copyright notice.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">4. Governing Law</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">Your use of this website and any dispute arising out of such use is subject to the laws of India, with exclusive jurisdiction in the courts of Hyderabad, Telangana.</p>
                </section>

                <section className="bg-gold/5 p-8 rounded-xl border border-gold/10">
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">Business Details</h2>
                  <div className="space-y-2 text-sm text-foreground/80">
                    <p className="font-bold text-lg text-foreground">TwinkleStar Gold & Diamonds</p>
                    <p>Flat No 103 My Adobe The Sirius, Suryodaya Colony, Bandlaguda Jagir, Hyderabad – 500086</p>
                    <p className="mt-4 italic">Registered Business Address matches KYC/GST documentation.</p>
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
