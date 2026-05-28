import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookOpen } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import { departmentsData, Department } from "@/lib/departmentsData";
import heroBg from "../assets/hero-campus.jpg";

// Detailed course data for Mahila Gram Vidhyapith
const mahilaGramCourses = [
  {
    title: "Rural Farm Management",
    desc: "Modern agricultural techniques, soil management, crop science, and agribusiness for rural development.",
    duration: "4 Years",
    level: "UG (BRS)",
    icon: "🌾",
  },
  {
    title: "Rural Home Science Management",
    desc: "Nutrition, textiles, family resource management, and community health for rural households.",
    duration: "4 Years",
    level: "UG (BRS)",
    icon: "🏡",
  },
];

// Per-department modal content override
const departmentModalContent: Record<string, { courses: { title: string; desc: string; duration: string; level: string; icon: string }[] }> = {
  "mahila-gram-vidhyapith": {
    courses: mahilaGramCourses,
  },
};

function DepartmentModal({ dept, onClose }: { dept: Department; onClose: () => void }) {
  const custom = departmentModalContent[dept.id];
  const courses = custom
    ? custom.courses
    : dept.courses.map((c) => ({ title: c, desc: "", duration: "—", level: "—", icon: "📚" }));

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        {/* Modal Box */}
        <motion.div
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
          initial={{ opacity: 0, scale: 0.92, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 30 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Gold top bar */}
          <div className="h-2 bg-vibrant-gold rounded-t-2xl" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors z-20"
            aria-label="Close modal"
          >
            <X size={18} className="text-gray-600" />
          </button>

          <div className="p-8">
            {/* Icon + Name */}
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl bg-vibrant-gold/10 flex items-center justify-center text-vibrant-gold shrink-0">
                <dept.icon size={28} />
              </div>
              <div>
                <p className="text-xs font-semibold text-vibrant-gold uppercase tracking-widest mb-1">Department</p>
                <h2 className="font-heading text-2xl font-bold text-navy leading-tight">{dept.name}</h2>
              </div>
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed mb-8 border-l-4 border-vibrant-gold/40 pl-4">
              {dept.longDesc}
            </p>

            {/* Courses Section */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <BookOpen size={18} className="text-vibrant-gold" />
                <h3 className="font-heading text-lg font-bold text-navy uppercase tracking-wide">Courses Offered</h3>
              </div>

              <div className="grid gap-4">
                {courses.map((course, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="flex gap-4 p-4 rounded-xl border border-border bg-gray-50 hover:border-vibrant-gold/50 hover:bg-vibrant-gold/5 transition-colors"
                  >
                    <span className="text-2xl shrink-0">{course.icon}</span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-heading font-semibold text-navy mb-1">{course.title}</h4>
                      {course.desc && (
                        <p className="text-muted-foreground text-sm leading-relaxed mb-2">{course.desc}</p>
                      )}
                      <div className="flex gap-3 flex-wrap">
                        {course.duration !== "—" && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-navy/10 text-navy font-medium">
                            {course.duration}
                          </span>
                        )}
                        {course.level !== "—" && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-vibrant-gold/15 text-amber-700 font-medium">
                            {course.level}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const Departments = () => {
  const [selected, setSelected] = useState<Department | null>(null);

  return (
    <div className="pt-24 min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative h-[40vh] min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy/70" />
        </div>
        <div className="relative container-wide text-center z-10">
          <AnimatedSection>
            <span className="text-vibrant-gold text-sm font-semibold tracking-widest uppercase">Academics</span>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-white mt-3 mb-6">Our Departments</h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto italic">
              Centers of academic excellence driving innovation and learning.
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Cards */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {departmentsData.map((dept, i) => (
              <AnimatedSection key={dept.id} delay={i * 0.1} direction={i % 3 === 0 ? "up" : i % 3 === 1 ? "left" : "right"}>
                <div className="group bg-white rounded-2xl border border-border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col hover:-translate-y-2">
                  <div className="h-2 bg-vibrant-gold" />
                  <div className="p-8 flex flex-col flex-1">
                    <div className="w-12 h-12 rounded-xl bg-vibrant-gold/10 flex items-center justify-center mb-6 text-vibrant-gold group-hover:bg-vibrant-gold group-hover:text-white transition-colors duration-300">
                      <dept.icon size={24} />
                    </div>
                    <h3 className="font-heading text-2xl font-bold mb-4 text-navy group-hover:text-vibrant-gold transition-colors">
                      {dept.name}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed mb-6 flex-1">{dept.shortDesc}</p>
                    <button
                      onClick={() => setSelected(dept)}
                      className="pt-6 border-t border-border flex items-center justify-between w-full group/btn"
                    >
                      <span className="text-navy font-bold text-sm uppercase tracking-wider group-hover/btn:text-vibrant-gold transition-colors">
                        Explore Details
                      </span>
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-vibrant-gold group-hover:text-white transition-colors">
                        →
                      </div>
                    </button>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Modal */}
      {selected && <DepartmentModal dept={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default Departments;
