import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Upload, Trash2, ImageOff, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchGallery, uploadGalleryImage, deleteGalleryImage,
  GalleryItem, GalleryCategory,
} from "@/lib/galleryService";

const CATEGORIES: GalleryCategory[] = [
  "Campus", "Events", "Classroom", "Visit", "Shram",
  "FARM MANAGEMENT", "NSS", "GAUSHALA", "PRACTICAL",
  "FEILD VISIT", "BHAGINI VIDHYALAY", "B.R.MAHETA U.B.VIDHYALAY", "PRIMARY SCHOOL",
];

const COLOR_POOL = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-green-100 text-green-700",
  "bg-orange-100 text-orange-700",
  "bg-rose-100 text-rose-700",
  "bg-yellow-100 text-yellow-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
  "bg-pink-100 text-pink-700",
  "bg-cyan-100 text-cyan-700",
  "bg-lime-100 text-lime-700",
  "bg-amber-100 text-amber-700",
  "bg-violet-100 text-violet-700",
];

const getCategoryColor = (cat: string) =>
  COLOR_POOL[Math.abs(cat.split("").reduce((a, c) => a + c.charCodeAt(0), 0)) % COLOR_POOL.length];

const AdminGallery = () => {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [category, setCategory] = useState<GalleryCategory>("Campus");
  const [title, setTitle] = useState("");
  const [filterCat, setFilterCat] = useState<"All" | GalleryCategory>("All");
  const [confirmDelete, setConfirmDelete] = useState<GalleryItem | null>(null);

  const { data: images = [], isLoading } = useQuery<GalleryItem[]>({
    queryKey: ["gallery"],
    queryFn: fetchGallery,
  });

  const uploadMutation = useMutation({
    mutationFn: () => uploadGalleryImage(file!, category, title || undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      setFile(null); setPreview(null); setTitle("");
      toast.success("Photo uploaded successfully.");
    },
    onError: (e: any) => toast.error(e?.message || "Upload failed."),
  });

  const deleteMutation = useMutation({
    mutationFn: (item: GalleryItem) => deleteGalleryImage(item),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gallery"] });
      setConfirmDelete(null);
      toast.success("Photo deleted.");
    },
    onError: (e: any) => toast.error(e?.message || "Delete failed."),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast.error("File too large. Max 5MB."); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const filtered = filterCat === "All" ? images : images.filter((i) => i.category === filterCat);

  return (
    <div className="min-h-screen bg-secondary pt-24 pb-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border-t-4 border-navy">
          <h1 className="text-2xl font-bold text-navy">Gallery Management</h1>
          <p className="text-muted-foreground text-sm mt-1">Upload and manage campus photos</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
          <h2 className="text-lg font-bold text-navy mb-5">Upload New Photo</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {/* File picker */}
            <div>
              <label className="block text-sm font-semibold text-navy mb-2">Select Image</label>
              <label className="flex flex-col items-center justify-center gap-3 px-4 py-8 rounded-xl border-2 border-dashed border-border bg-secondary/40 cursor-pointer hover:border-vibrant-gold hover:bg-secondary/70 transition-colors">
                {preview ? (
                  <img src={preview} alt="preview" className="w-full max-h-40 object-contain rounded-lg" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground text-center">Click to choose photo<br />(JPG, PNG, WEBP — max 5MB)</span>
                  </>
                )}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileChange} />
              </label>
              {file && (
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground truncate">{file.name}</span>
                  <button onClick={() => { setFile(null); setPreview(null); }} className="text-xs text-red-500 hover:underline ml-2">Remove</button>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-1">Title (Optional)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-secondary/60 focus:outline-none focus:ring-2 focus:ring-vibrant-gold"
                  placeholder="e.g. Annual Day 2024"
                />
              </div>
              <button
                onClick={() => uploadMutation.mutate()}
                disabled={!file || uploadMutation.isPending}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-navy text-white font-semibold hover:bg-navy/90 transition-colors disabled:opacity-50"
              >
                {uploadMutation.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                  : <><Upload className="w-4 h-4" /> Upload Photo</>
                }
              </button>
            </div>
          </div>
        </div>

        {/* Manage Photos */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-border">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <h2 className="text-lg font-bold text-navy">All Photos ({images.length})</h2>
            <div className="flex flex-wrap gap-2">
              {(["All", ...CATEGORIES] as ("All" | GalleryCategory)[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setFilterCat(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    filterCat === c ? "bg-navy text-white" : "bg-secondary hover:bg-muted"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {isLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-xl bg-secondary animate-pulse" />
              ))}
            </div>
          )}

          {!isLoading && filtered.length === 0 && (
            <div className="flex flex-col items-center py-16 text-muted-foreground">
              <ImageOff className="w-10 h-10 mb-3" />
              <p>No photos in this category.</p>
            </div>
          )}

          {!isLoading && filtered.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((img) => (
                <motion.div
                  key={img.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative rounded-xl overflow-hidden border border-border aspect-square bg-secondary"
                >
                  <img src={img.imageUrl} alt={img.title || img.category} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex flex-col items-center justify-center gap-2">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ${getCategoryColor(img.category)}`}>
                      {img.category}
                    </span>
                    {img.title && (
                      <span className="text-white text-xs text-center px-2 opacity-0 group-hover:opacity-100 transition-opacity line-clamp-2">
                        {img.title}
                      </span>
                    )}
                    <button
                      onClick={() => setConfirmDelete(img)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full bg-red-500 hover:bg-red-600 text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setConfirmDelete(null)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10"
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setConfirmDelete(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
              <div className="mb-4">
                <img src={confirmDelete.imageUrl} alt="" className="w-full h-32 object-cover rounded-lg mb-3" />
                <h3 className="font-bold text-navy text-lg">Delete this photo?</h3>
                <p className="text-muted-foreground text-sm mt-1">This action cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setConfirmDelete(null)} className="flex-1 px-4 py-2 rounded-lg border border-border text-sm font-semibold hover:bg-secondary transition-colors">
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(confirmDelete)}
                  disabled={deleteMutation.isPending}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-60"
                >
                  {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminGallery;
