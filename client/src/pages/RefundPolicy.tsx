import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";

export default function RefundPolicy() {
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
              <h1 className="text-4xl md:text-5xl font-display font-bold mb-2 text-gradient-gold">Refund & Cancellation Policy</h1>
              <div className="h-[1px] w-24 bg-gold/50 mb-8" />
              <p className="text-muted-foreground/80 mb-12 font-sans italic">Effective Date: February 17, 2026</p>
              
              <div className="space-y-12 text-foreground/90 leading-[1.8] font-sans">
                <section>
                  <p className="text-lg">At TwinkleStar Gold & Diamonds, we deal in precious metals and high-value items. Due to the nature of these products, all purchases are governed by the following policy.</p>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">1. Cancellation Policy</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <ul className="space-y-4 text-muted-foreground">
                    <li>• Orders may be cancelled only before dispatch.</li>
                    <li>• Once the order is processed or shipped, cancellation requests will not be accepted.</li>
                    <li>• Customized or special-order products cannot be cancelled under any circumstances.</li>
                    <li>• If cancellation is approved prior to dispatch, refunds will be initiated to the original payment method.</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">2. Return Policy</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p>We do not accept returns of products once delivered. In the unlikely event that a wrong product is delivered or arrives damaged, the customer must notify us within <span className="text-gold font-bold">24 hours</span> of delivery.</p>
                  <p className="mt-4">The product must:</p>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-muted-foreground">
                    <li className="flex items-center gap-2"><span>•</span> Be unused</li>
                    <li className="flex items-center gap-2"><span>•</span> In original packaging</li>
                    <li className="flex items-center gap-2"><span>•</span> Include invoice & certification</li>
                    <li className="flex items-center gap-2"><span>•</span> No tampering with seal</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">3. Refund Processing</h2>
                  <div className="h-[1px] w-full bg-gold/10 mb-6" />
                  <p className="text-muted-foreground">Approved refunds will be processed to the original payment method within <span className="text-gold font-bold">7–10 working days</span> after verification.</p>
                </section>

                <section className="bg-gold/5 p-8 rounded-xl border border-gold/10">
                  <h2 className="text-2xl font-display font-bold text-gold mb-4">Refund Queries</h2>
                  <div className="space-y-2 text-sm text-foreground/80">
                    <p className="font-bold text-lg text-foreground">TwinkleStar Gold & Diamonds</p>
                    <p>Flat No 103 My Adobe The Sirius, Suryodaya Colony, Hyderabad – 500086</p>
                    <div className="pt-4 space-y-1">
                      <p>Phone: <span className="text-gold">9592474849</span></p>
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
