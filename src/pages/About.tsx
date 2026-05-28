import AnimatedSection from "@/components/AnimatedSection";
import SectionHeading from "@/components/SectionHeading";
import { Target, Eye, MapPin, Calendar, Users, BookOpen, Award, Building2 } from "lucide-react";
import heroBg from "../assets/hero-campus.jpg";
import logoImg from "../assets/logo.jpeg";

const highlights = [
  { icon: Calendar,  label: "Established",     value: "1930" },
  { icon: Users,     label: "Students",         value: "500+" },
  { icon: BookOpen,  label: "Programs Offered", value: "7+" },
  { icon: Award,     label: "Years of Service", value: "90+" },
];

const timeline = [
  { year: "1930", title: "સ્થાપના (Foundation)", desc: "ગ્રામ સેવા મંદિર, નારદીપુરની સ્થાપના ગ્રામ્ય સમાજ સેવા અને શિક્ષણ પ્રસારના ઉદ્દેશ્ય સાથે કરવામાં આવી." },
  { year: "1950", title: "વિસ્તરણ (Expansion)", desc: "ગ્રામ્ય મહિલા શિક્ષણ અને ગૃહ વિજ્ઞાન વિભાગ ઉમેરવામાં આવ્યો." },
  { year: "1980", title: "માન્યતા (Recognition)", desc: "Gujarat University સાથે સંલગ્નતા અને સરકારી માન્યતા પ્રાપ્ત." },
  { year: "2000", title: "આધુનિકીકરણ (Modernization)", desc: "નવી ઇમારત, પ્રયોગશાળા અને ડિજિટલ સુવિધાઓ ઉમેરવામાં આવી." },
  { year: "2024", title: "ડિજિટલ કેમ્પસ", desc: "ઓનલાઈન પ્રવેશ, ડિજિટલ ગ્રંથાલય અને સ્માર્ટ ક્લાસરૂમ સાથે સંપૂર્ણ ડિજિટલ પ્રગતિ." },
];

const About = () => (
  <div className="pt-24">
    {/* Hero */}
    <section className="relative h-[40vh] min-h-[400px] flex items-center">
      <div className="absolute inset-0">
        <img src={heroBg} alt="Campus" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-navy/70" />
      </div>
      <div className="relative container-wide text-center z-10">
        <AnimatedSection>
          <span className="text-vibrant-gold text-sm font-semibold tracking-widest uppercase">About Us</span>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-white mt-3 mb-4">
            Gram Seva Mandir, Nardipur
          </h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto italic">
            "શિક્ષણ થકી સમાજ સેવા"
          </p>
        </AnimatedSection>
      </div>
    </section>

    {/* Quick Info */}
    <section className="bg-navy py-10">
      <div className="container-wide">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {highlights.map((h, i) => (
            <AnimatedSection key={i} delay={i * 0.08}>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-vibrant-gold/20 flex items-center justify-center mx-auto mb-3">
                  <h.icon className="w-6 h-6 text-vibrant-gold" />
                </div>
                <p className="text-2xl font-bold text-vibrant-gold">{h.value}</p>
                <p className="text-white/70 text-sm mt-1">{h.label}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>

    {/* About Institution */}
    <section className="section-padding">
      <div className="container-wide">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <AnimatedSection>
            <div className="flex flex-col items-center justify-center bg-secondary rounded-2xl p-10">
              <img src={logoImg} alt="GSM Logo" className="w-32 h-32 object-contain mb-4" />
              <h2 className="font-heading text-xl font-bold text-navy text-center">Gram Seva Mandir</h2>
              <p className="text-vibrant-gold font-semibold text-sm tracking-widest uppercase mt-1">Nardipur, Gujarat</p>
              <div className="flex items-center gap-2 mt-4 text-muted-foreground text-sm">
                <MapPin className="w-4 h-4 text-vibrant-gold shrink-0" />
                <span>Near GEB, At Po. Nardipur, Ta. Kalol, Dist. Gandhinagar</span>
              </div>
            </div>
          </AnimatedSection>

          <AnimatedSection delay={0.15}>
            <span className="text-vibrant-gold text-sm font-semibold tracking-widest uppercase">Our Institution</span>
            <h2 className="font-heading text-3xl font-bold text-navy mt-2 mb-4">સંસ્થા વિશે</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              ગ્રામ સેવા મંદિર, નારદીપુર — ૧૯૩૦ માં સ્થાપિત — ગ્રામ્ય સમાજ સેવા અને ગ્રામ્ય મહિલા ઉત્થાન માટે સમર્પિત એક ઐતિહાસિક શૈક્ષણિક સંસ્થા છે.આ સંસ્થા ગ્રામ્ય વિસ્તારના વિદ્યાર્થીઓને ઉચ્ચ ગુણવત્તાયુક્ત શિક્ષણ પ્રદાન કરે છે.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              "We don't just award degrees; we empower the next generation of nation-builders." — આ ઉક્તિ અમારી સંસ્થાની ભાવના દર્શાવે છે. અહીં ભણતા દરેક વિદ્યાર્થી સમાજ સેવા, ગ્રામ વિકાસ અને રાષ્ટ્ર નિર્માણ માટે તૈયાર થાય છે.
            </p>
            <div className="flex flex-wrap gap-3">
              <span className="px-4 py-2 rounded-full bg-navy/10 text-navy text-sm font-semibold">Gujarat University Affiliated</span>
              <span className="px-4 py-2 rounded-full bg-vibrant-gold/10 text-navy text-sm font-semibold">Est. 1930</span>
              <span className="px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-semibold">Govt. Recognized</span>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>

    {/* Mission & Vision */}
    <section className="section-padding bg-secondary">
      <div className="container-wide">
        <SectionHeading label="Our Purpose" title="Mission & Vision" />
        <div className="grid md:grid-cols-2 gap-8 mt-8">
          <AnimatedSection>
            <div className="bg-white rounded-xl p-8 border h-full">
              <Target className="w-10 h-10 text-vibrant-gold mb-4" />
              <h3 className="font-heading text-2xl font-bold text-navy mb-4">Mission</h3>
              <p className="text-muted-foreground leading-relaxed">
                ગ્રામ્ય સમાજ સેવા, ગ્રામ્ય મહિલા ઉત્થાન અને ગ્રામ વિકાસ માટે ઉચ્ચ ગુણવત્તાયુક્ત, સુલભ અને મૂલ્ય-આધારિત શિક્ષણ પ્રદાન કરવું — જેથી વિદ્યાર્થીઓ સ્વ-નિર્ભર, સ્વ-સ્ફૂર્ત અને સ્વ-ગૌરવ ધરાવતા નાગરિક બને.
              </p>
            </div>
          </AnimatedSection>
          <AnimatedSection delay={0.15}>
            <div className="bg-white rounded-xl p-8 border h-full">
              <Eye className="w-10 h-10 text-vibrant-gold mb-4" />
              <h3 className="font-heading text-2xl font-bold text-navy mb-4">Vision</h3>
              <p className="text-muted-foreground leading-relaxed">
                ગ્રામ્ય ક્ષેત્રમાં ઉચ્ચ શિક્ષણ, ગ્રામ ઉદ્યોગ, ગૃહ વિજ્ઞાન, ખેત વ્યવસ્થાપન અને સામાજિક સેવા ક્ષેત્રે અગ્રણી સંસ્થા બનવું — જ્યાં દરેક વિદ્યાર્થી સ્વ-ઉત્કર્ષ સાથે સમાજ ઉત્કર્ષ માટે પ્રેરિત થાય.
              </p>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>

    {/* Key Highlights */}
    <section className="section-padding">
      <div className="container-wide">
        <SectionHeading label="Key Highlights" title="સંસ્થાની વિશેષતાઓ" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {[
            { icon: Building2, title: "Gujarat University Affiliated", desc: "Gujarat University સાથે સત્તાવાર સંલગ્ન — ડિગ્રી સરકાર માન્ય." },
            { icon: Users,     title: "500+ વિદ્યાર્થીઓ",             desc: "દર વર્ષે ૫૦૦ થી વધુ વિદ્યાર્થીઓ વિવિધ અભ્યાસક્રમોમાં પ્રવેશ મેળવે છે." },
            { icon: BookOpen,  title: "7+ અભ્યાસક્રમો",               desc: "ગૃહ વિજ્ઞાન, ખેત વ્યવસ્થાપન, NSS, ભગિની વિદ્યાલય સહિત અનેક કોર્સ." },
            { icon: Award,     title: "90+ વર્ષ સેવા",                 desc: "૧૯૩૦ થી અવિરત ગ્રામ સેવા અને ઉચ્ચ શિક્ષણ પ્રદાન." },
            { icon: MapPin,    title: "ગ્રામ્ય સ્થાન",                 desc: "નારદીપુર, તા. કલોલ, જિ. ગાંધીનગર — ગ્રામ્ય વિદ્યાર્થીઓ માટે સુલભ." },
            { icon: Target,    title: "મહિલા ઉત્થાન",                  desc: "ખાસ કરીને ગ્રામ્ય મહિલાઓ માટે ઉચ્ચ શિક્ષણ અને સ્વ-નિર્ભરતા." },
          ].map((item, i) => (
            <AnimatedSection key={i} delay={i * 0.07}>
              <div className="bg-white rounded-xl p-6 border border-border hover:shadow-md transition-shadow">
                <div className="w-10 h-10 rounded-lg bg-vibrant-gold/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-vibrant-gold" />
                </div>
                <h4 className="font-bold text-navy mb-2">{item.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>

    {/* Principal's Message */}
    <section className="section-padding">
      <div className="container-wide max-w-4xl mx-auto">
        <AnimatedSection>
          <div className="bg-navy rounded-2xl p-8 sm:p-10 text-white flex flex-col sm:flex-row gap-8 items-center">
            <div className="w-24 h-24 rounded-full bg-vibrant-gold/20 flex items-center justify-center shrink-0">
              <BookOpen className="w-10 h-10 text-vibrant-gold" />
            </div>
            <div>
              <span className="text-vibrant-gold text-xs font-semibold tracking-widest uppercase">Principal's Message</span>
              <h3 className="font-heading text-xl font-bold mt-1 mb-1">Ms. Manjulaben J. Padvi</h3>
              <p className="text-vibrant-gold text-xs font-semibold uppercase tracking-wider mb-4">I/c Principal — BRS, MA, GBTC</p>
              <p className="text-white/80 leading-relaxed text-sm">
                "Welcome to Gram Seva Mandir, Nardipur — a place where education meets service. Our institution has been serving the rural community since 1930 with dedication and commitment. We believe in empowering every student to become a responsible citizen and a nation-builder. Join us in this journey of learning and service."
              </p>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  </div>
);

export default About;
