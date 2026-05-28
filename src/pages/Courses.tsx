import { useState } from "react";
import AnimatedSection from "@/components/AnimatedSection";
import { Clock, ArrowRight, Search } from "lucide-react";
import heroBg from "../assets/hero-campus.jpg";

const allCourses = [
  // Mahila Gram Vidhyapith
  { title: "Bachelor of Rural Study (BRS) - Rural Farm Management", dept: "Mahila Gram Vidhyapith", duration: "4 Years", level: "UG", desc: "Focuses on modern agricultural practices, farm management, and rural development." },
  { title: "Bachelor of Rural Study (BRS) - Rural Home Science Management", dept: "Mahila Gram Vidhyapith", duration: "4 Years", level: "UG", desc: "Covers nutrition, textiles, family resource management, and rural home science." },
  
  // Bhagini Vidhyalay
  { title: "Secondary Education (SSC)", dept: "Bhagini Vidhyalay", duration: "2 Years", level: "SSC", desc: "Standard 9th and 10th — building a strong academic foundation." },
  { title: "Higher Secondary Education (HSC)", dept: "Bhagini Vidhyalay", duration: "2 Years", level: "HSC", desc: "Standard 11th and 12th — preparing students for higher education and careers." },

  // B.R. Maheta Uttar Buniyadi Vidhyalay
  { title: "Buniyadi Education Program", dept: "B.R. Maheta Uttar Buniyadi Vidhyalay", duration: "2 Years", level: "Basic", desc: "Gandhian-inspired basic education with emphasis on practical and vocational skills." },

  // Bhatt H.V.C. Primary School
  { title: "Primary Education (Std 1–5)", dept: "Bhatt H.V.C. Primary School", duration: "5 Years", level: "Primary", desc: "Foundation-level education focusing on literacy, numeracy, and values." },
  { title: "Upper Primary Education (Std 6–8)", dept: "Bhatt H.V.C. Primary School", duration: "3 Years", level: "Primary", desc: "Upper primary curriculum preparing students for secondary education." },

  // Gaushala
  { title: "Animal Husbandry & Dairy Management", dept: "Gaushala", level: "Certificate", desc: "Practical training in cow care, dairy management, and organic farming." },

  // Library
  { title: "Library & Information Science", dept: "Library", level: "Certificate", desc: "Training in library management, cataloguing, and digital resource handling." },
];

const depts = [
  "All",
  "Mahila Gram Vidhyapith",
  "Bhagini Vidhyalay",
  "B.R. Maheta Uttar Buniyadi Vidhyalay",
  "Bhatt H.V.C. Primary School",
  "Gaushala",
  "Library",
];

const Courses = () => {
  const [dept, setDept] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = allCourses.filter((c) => {
    if (dept !== "All" && c.dept !== dept) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="pt-24">
      <section className="relative h-[40vh] min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy/70" />
        </div>
        <div className="relative container-wide text-center z-10">
          <AnimatedSection>
            <span className="text-gold text-sm font-semibold tracking-widest uppercase">Academics</span>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-primary-foreground mt-3 mb-6">Our Courses</h1>
            <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto">Explore our diverse range of programs across all departments.</p>
          </AnimatedSection>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide">
          {/* Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-8 items-start md:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg border bg-popover text-foreground focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>

          {/* Department Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-10">
            {depts.map((d) => (
              <button
                key={d}
                onClick={() => setDept(d)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  dept === d ? "bg-navy text-primary-foreground" : "bg-secondary hover:bg-muted"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Course Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course, i) => (
              <AnimatedSection key={course.title} delay={i * 0.05}>
                <div className="group bg-popover rounded-xl p-6 border hover-lift h-full flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-gold line-clamp-1">{course.dept}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-secondary whitespace-nowrap">{course.level}</span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2 group-hover:text-gold transition-colors">{course.title}</h3>
                  <p className="text-muted-foreground text-sm flex-1 mb-4">{course.desc}</p>
                  <div className="flex items-center justify-between pt-4 border-t">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" /> {course.duration}
                    </span>
                    <ArrowRight className="w-4 h-4 text-gold opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>

          {filtered.length === 0 && (
            <p className="text-center text-muted-foreground py-12">No courses found matching your criteria.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Courses;
