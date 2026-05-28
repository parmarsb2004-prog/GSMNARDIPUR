import { useState } from "react";
import AnimatedSection from "@/components/AnimatedSection";
import { motion, AnimatePresence } from "framer-motion";
import { X, ImageOff } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import heroBg from "../assets/hero-campus.jpg";
import { fetchGallery, GalleryItem, GalleryCategory } from "@/lib/galleryService";

const CATEGORIES: ("All" | GalleryCategory)[] = [
  "All", "Campus", "Events", "Classroom", "Visit", "Shram",
  "FARM MANAGEMENT", "NSS", "GAUSHALA", "PRACTICAL",
  "FEILD VISIT", "BHAGINI VIDHYALAY", "B.R.MAHETA U.B.VIDHYALAY", "PRIMARY SCHOOL",
];

const Gallery = () => {
  const [cat, setCat] = useState<"All" | GalleryCategory>("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const { data: images = [], isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["gallery"],
    queryFn: fetchGallery,
  });

  const filtered = cat === "All" ? images : images.filter((i) => i.category === cat);

  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="relative h-[40vh] min-h-[400px] flex items-center">
        <div className="absolute inset-0">
          <img src={heroBg} alt="Campus" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy/70" />
        </div>
        <div className="relative container-wide text-center z-10">
          <AnimatedSection>
            <span className="text-gold text-sm font-semibold tracking-widest uppercase">Gallery</span>
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-primary-foreground mt-3 mb-6">Campus Gallery</h1>
            <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto">A glimpse into our vibrant campus life.</p>
          </AnimatedSection>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-wide">
          {/* Filter tabs */}
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  cat === c ? "gold-gradient text-primary" : "bg-secondary hover:bg-muted"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Loading skeletons */}
          {isLoading && (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="break-inside-avoid rounded-xl bg-secondary animate-pulse h-48 mb-4" />
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <ImageOff className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-lg font-semibold text-muted-foreground">No photos in this category yet.</p>
            </div>
          )}

          {/* Masonry grid */}
          {!isLoading && filtered.length > 0 && (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {filtered.map((img, i) => (
                <AnimatedSection key={img.id} delay={i * 0.04}>
                  <div
                    className="break-inside-avoid rounded-xl overflow-hidden cursor-pointer group mb-4"
                    onClick={() => setLightbox(img)}
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={img.imageUrl}
                        alt={img.title || img.category}
                        className="w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-navy/0 group-hover:bg-navy/50 transition-colors flex flex-col items-center justify-center gap-1">
                        {img.title && (
                          <span className="text-white font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity px-3 text-center">
                            {img.title}
                          </span>
                        )}
                        <span className="text-white/70 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                          {img.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-navy/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button className="absolute top-6 right-6 text-white" onClick={() => setLightbox(null)}>
              <X className="w-8 h-8" />
            </button>
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              className="flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title || lightbox.category}
                className="max-w-full max-h-[80vh] rounded-xl object-contain shadow-2xl"
              />
              {lightbox.title && (
                <p className="text-white font-semibold text-lg">{lightbox.title}</p>
              )}
              <span className="text-white/60 text-sm">{lightbox.category}</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Gallery;
