import { useState } from "react";
import AnimatedSection from "@/components/AnimatedSection";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import heroBg from "../assets/hero-campus.jpg";
import { supabase } from "@/supabaseClient";

const COLLEGE_EMAIL = "gramsevamandir7@gmail.com";
const EDGE_FUNCTION_URL = "https://ywecvjgxbuelcnyzqewp.supabase.co/functions/v1/send-contact-email";

// EmailJS config — fill these after creating account at emailjs.com
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID ?? "";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? "";
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? "";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const update = (k: string, v: string) => setForm({ ...form, [k]: v });

  const contactInfo = [
    { icon: MapPin, title: "Address", detail: "Gram Seva Mandir, Nardipur, Near by GEB, At Po.-Nardipur, Ta.-Kalol, Dist.-Gandhinagar" },
    { icon: Phone, title: "Phone", detail: "NAME : Ms. Manjulaben J. Padvi \n(I/c Principle)\nNO. : +91 9624518017" },
    { icon: Mail, title: "Email", detail: "gramsevamandir7@gmail.com" },
    { icon: Clock, title: "Office Hours", detail: "Mon - Sat: 9:00 AM - 5:00 PM" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) return;
    setStatus("loading");

    try {
      // 1. Save to DB
      const { error } = await supabase.from("contact_messages").insert({
        name: form.name, email: form.email, subject: form.subject, message: form.message,
      });
      if (error) throw error;

      // 2. Try EmailJS first (no deploy needed)
      if (EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
        const emailjs = await import("@emailjs/browser");
        await emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          {
            from_name: form.name,
            from_email: form.email,
            subject: form.subject,
            message: form.message,
            to_email: COLLEGE_EMAIL,
            reply_to: form.email,
          },
          EMAILJS_PUBLIC_KEY
        );
      } else {
        // 3. Fallback: try Edge Function silently
        try {
          const { data: { session } } = await supabase.auth.getSession();
          await fetch(EDGE_FUNCTION_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
            },
            body: JSON.stringify(form),
          });
        } catch { /* silent */ }
      }

      setStatus("success");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="pt-24">
      <section className="relative h-[40vh] min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy/70" />
        </div>
        <div className="relative container-wide text-center z-10">
          <AnimatedSection>
            <span className="text-gold text-sm font-semibold tracking-widest uppercase">Get in Touch</span>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-primary-foreground mt-3 mb-6">Contact Us</h1>
            <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto">We'd love to hear from you. Reach out with any questions.</p>
          </AnimatedSection>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Info Cards */}
            <div className="space-y-4">
              {contactInfo.map((info, i) => (
                <AnimatedSection key={info.title} delay={i * 0.1} direction="right">
                  <div className="bg-popover rounded-xl p-5 border hover-lift flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center shrink-0">
                      <info.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{info.title}</h3>
                      <p className="text-muted-foreground text-sm whitespace-pre-line">{info.detail}</p>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>

            {/* Form */}
            <AnimatedSection delay={0.2} direction="left" className="lg:col-span-2">
              <div className="bg-popover rounded-2xl p-8 border shadow-md">
                <h3 className="font-heading text-2xl font-bold mb-6">Send a Message</h3>

                {/* Success */}
                {status === "success" && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200 mb-6">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                    <p className="text-green-700 font-medium">Your message has been sent successfully!</p>
                  </div>
                )}

                {/* Error */}
                {status === "error" && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 mb-6">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <p className="text-red-700 font-medium">Something went wrong. Please try again.</p>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Name</label>
                      <input value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-gold" placeholder="Your name" required />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Email</label>
                      <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-gold" placeholder="your@email.com" required />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium mb-2 block">Subject</label>
                      <input value={form.subject} onChange={(e) => update("subject", e.target.value)} className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-gold" placeholder="Subject" required />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-sm font-medium mb-2 block">Message</label>
                      <textarea value={form.message} onChange={(e) => update("message", e.target.value)} rows={5} className="w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-gold resize-none" placeholder="Your message..." required />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="mt-6 px-8 py-3 rounded-lg gold-gradient text-primary font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60"
                  >
                    {status === "loading"
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                      : <><Send className="w-4 h-4" /> Send Message</>
                    }
                  </button>
                </form>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
