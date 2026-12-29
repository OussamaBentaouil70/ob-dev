import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { motion } from "motion/react";
import { CheckCircle2, Mail, MapPin, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/src/context/LanguageContext";

const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  website: z.string().max(200).optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function Contact() {
  const { t, language } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(
          result?.error ||
            (language === "en"
              ? "Unable to send your message. Please try again."
              : "Impossible d'envoyer votre message. Veuillez réessayer.")
        );
      }
      setSubmitted(true);
      reset();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : language === "en"
            ? "Unable to send your message. Please try again."
            : "Impossible d'envoyer votre message. Veuillez réessayer."
      );
    }
  };

  useGSAP(() => {
    const tl = gsap.timeline();
    tl.from(".contact-info > *", {
      opacity: 0,
      x: -30,
      duration: 1,
      stagger: 0.2,
      ease: "power3.out"
    })
    .from(".contact-form", {
      opacity: 0,
      y: 30,
      duration: 1,
      ease: "power3.out"
    }, "-=0.6");
  }, { scope: containerRef });

  useEffect(() => {
    if (!submitted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSubmitted(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [submitted]);

  return (
    <div ref={containerRef} className="pt-32 pb-32 min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="contact-info">
            <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 italic">{t.contact.title}</h1>
            <p className="text-xl text-muted-foreground mb-12 max-lg:max-w-lg leading-relaxed">
              {t.contact.subtitle}
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-1">Email</h4>
                  <p className="text-xl font-medium">oussama.bentaouil.ob@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-widest text-muted-foreground mb-1">Office</h4>
                  <p className="text-xl font-medium">{language === 'en' ? 'Marrakech, Morocco' : 'Marrakech, Maroc'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="contact-form bg-secondary/20 p-8 md:p-12 rounded-2xl border border-border">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="sr-only" aria-hidden="true">
                  <label>
                    Website
                    <input
                      {...register("website")}
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                       {t.contact.labels.id}
                    </label>
                    <Input
                      {...register("name")}
                      placeholder={t.contact.placeholders.name}
                      className="bg-background border-border h-14 rounded-xl focus:ring-primary focus:border-primary transition-all px-6 text-lg"
                    />
                    {errors.name && <p className="text-destructive text-xs font-mono">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-3">
                    <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                       {t.contact.labels.comm}
                    </label>
                    <Input
                      {...register("email")}
                      placeholder={t.contact.placeholders.email}
                      className="bg-background border-border h-14 rounded-xl focus:ring-primary focus:border-primary transition-all px-6 text-lg"
                    />
                    {errors.email && <p className="text-destructive text-xs font-mono">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    {t.contact.labels.core}
                  </label>
                  <Input
                    {...register("subject")}
                    placeholder={t.contact.placeholders.subject}
                    className="bg-background border-border h-14 rounded-xl focus:ring-primary focus:border-primary transition-all px-6 text-lg"
                  />
                  {errors.subject && <p className="text-destructive text-xs font-mono">{errors.subject.message}</p>}
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    {t.contact.labels.tech}
                  </label>
                  <Textarea
                    {...register("message")}
                    placeholder={t.contact.placeholders.message}
                    className="bg-background border-border min-h-[180px] rounded-xl focus:ring-primary focus:border-primary transition-all p-6 text-lg leading-relaxed"
                  />
                  {errors.message && <p className="text-destructive text-xs font-mono">{errors.message.message}</p>}
                </div>

                {error && (
                  <p role="alert" aria-live="polite" className="text-sm font-medium text-destructive bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-3">
                    {error}
                  </p>
                )}

                <Button type="submit" size="xl" className="w-full font-black tracking-tight h-16 bg-primary text-primary-foreground hover:scale-[1.02] active:scale-[0.98] transition-all rounded-full shadow-2xl text-xl" disabled={isSubmitting}>
                  {isSubmitting ? t.contact.status : t.contact.cta}
                </Button>
                
                <p className="text-center text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {t.contact.secure}
                </p>
              </form>
          </div>
        </div>
      </div>

      {submitted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-success-title"
        >
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setSubmitted(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-md bg-background border border-border rounded-3xl p-10 shadow-2xl text-center"
          >
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              aria-label={language === "en" ? "Close" : "Fermer"}
              className="absolute top-4 right-4 p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <X size={20} />
            </button>
            <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
              <CheckCircle2 size={40} />
            </div>
            <h3 id="contact-success-title" className="text-3xl font-bold mb-4">
              {language === "en" ? "Thank You!" : "Merci !"}
            </h3>
            <p className="text-muted-foreground leading-relaxed mb-8">
              {language === "en"
                ? "Your message has been sent successfully. We will get back to you shortly."
                : "Votre message a bien été envoyé. Nous vous répondrons très rapidement."}
            </p>
            <Button
              type="button"
              size="xl"
              onClick={() => setSubmitted(false)}
              className="w-full h-14 rounded-full font-bold"
            >
              {language === "en" ? "Close" : "Fermer"}
            </Button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
