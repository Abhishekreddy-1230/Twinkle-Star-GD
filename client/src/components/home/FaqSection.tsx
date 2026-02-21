import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { ChevronDown } from "lucide-react";
import type { Faq } from "@shared/schema";

export function FaqSection() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: faqs = [] } = useQuery<Faq[]>({
    queryKey: ['/api/faqs'],
  });

  if (faqs.length === 0) return null;

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <span className="text-gold text-xs tracking-[0.2em] uppercase font-bold mb-2 block">Common Questions</span>
          <h2 className="text-3xl md:text-4xl font-display font-bold">Frequently Asked Questions</h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq) => (
            <Card key={faq.id} className="border-white/10 overflow-hidden hover-elevate cursor-pointer" onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)} data-testid={`card-faq-${faq.id}`}>
              <div className="p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-medium text-white flex-1">{faq.question}</h3>
                  <ChevronDown className={`h-5 w-5 text-gold transition-transform duration-300 flex-shrink-0 ${expandedId === faq.id ? 'rotate-180' : ''}`} />
                </div>

                {expandedId === faq.id && (
                  <p className="text-muted-foreground mt-4 leading-relaxed whitespace-pre-wrap">{faq.answer}</p>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
