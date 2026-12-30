import { CheckCircle, ShieldCheck, Store, Tag, Blocks, Wallet, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/app/components/ui/accordion';
import { faqData, Language } from '@/app/data/faq';

export function FAQSection({ language }: { language: Language }) {
  
  const getCategoryIcon = (index: number) => {
    switch (index) {
      case 0: return <ShieldCheck className="w-6 h-6 text-sky-500" />;
      case 1: return <Store className="w-6 h-6 text-orange-500" />;
      case 2: return <Tag className="w-6 h-6 text-green-500" />;
      case 3: return <Blocks className="w-6 h-6 text-purple-500" />;
      case 4: return <Wallet className="w-6 h-6 text-emerald-500" />;
      default: return <MessageCircle className="w-6 h-6 text-blue-500" />;
    }
  };
const headerContent = {
    es: {
      title: 'Preguntas frecuentes',
      desc: 'Resuelve todas tus dudas sobre Woz Marketplace, nuestra plataforma y cómo podemos ayudarte a crecer.'
    },
    en: {
      title: 'Frequently asked questions',
      desc: 'Resolve all your doubts about Woz Marketplace, our platform, and how we can help you grow.'
    },
    pt: {
      title: 'Perguntas frequentes',
      desc: 'Tire todas as suas dúvidas sobre o Woz Marketplace, nossa plataforma e como podemos ajudá-lo a crescer.'
    }
  };

  return (
    <section id="faq" className="relative pt-6 md:pt-12 pb-20 bg-white overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto text-center mb-12 md:mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4 [text-wrap:balance]">
            {headerContent[language].title}
          </h2>
          <p className="text-base md:text-lg text-gray-600 font-normal">
            {headerContent[language].desc}
          </p>
        </motion.div>

        <div className="max-w-3xl lg:max-w-4xl mx-auto space-y-10 md:space-y-12">
          {faqData.map((category, index) => (
            <div key={index} className="w-full pt-8 first:pt-0">
              <h3 className="text-xl md:text-2xl font-bold tracking-tight text-gray-900 mb-1 flex items-center gap-2">
                {getCategoryIcon(index)}
                {category.title[language]}
              </h3>
              <p className="text-sm md:text-base text-gray-500 font-medium mb-4">
                {category.subtitle[language]}
              </p>
              <div className="w-full h-[2px] bg-blue-500 mb-2" />
              <Accordion type="single" collapsible className="w-full">
                {category.faqs.map((faq, faqIndex) => (
                  <AccordionItem 
                    key={faqIndex} 
                    value={`item-${index}-${faqIndex}`}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <AccordionTrigger className="text-left text-gray-900 font-bold text-base md:text-lg hover:text-blue-600 py-4 transition-colors">
                      {faq.q[language]}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-600 font-normal text-base md:text-[1.05rem] leading-relaxed pb-5">
                      {faq.a[language].split('\n').map((line, i, arr) => {
                        if (line.trim().startsWith('- ')) {
                          const isLastListItem = i === arr.length - 1 || !arr[i+1]?.trim().startsWith('- ');
                          return (
                            <div key={i} className={`flex items-start py-3 ${isLastListItem ? '' : 'border-b border-gray-100'}`}>
                              <CheckCircle className="w-[18px] h-[18px] text-green-500 mr-3 flex-shrink-0 mt-0.5 stroke-[1.5]" />
                              <span className="text-gray-700">{line.substring(2)}</span>
                            </div>
                          );
                        } else if (line.trim().startsWith('### ')) {
                          return (
                            <strong key={i} className="block mt-5 mb-2 text-gray-900 font-bold">
                              {line.substring(4)}
                            </strong>
                          );
                        } else if (line.trim() === '') {
                          return <div key={i} className="h-2"></div>;
                        }
                        return <p key={i} className={i !== 0 ? "mt-3" : ""}>{line}</p>;
                      })}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
