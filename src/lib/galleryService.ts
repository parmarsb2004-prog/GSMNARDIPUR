import { supabase } from "@/supabaseClient";

export type GalleryCategory = string;

export type GalleryItem = {
  id: string;
  imageUrl: string;
  imagePath?: string;
  category: GalleryCategory;
  title?: string;
  uploadedAt: Date;
};

const BUCKET = "gallery-images";

export const fetchGallery = async (): Promise<GalleryItem[]> => {
  const { data, error } = await supabase
    .from("gallery")
    .select("*")
    .order("uploaded_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    imageUrl: r.image_url,
    imagePath: r.image_path ?? undefined,
    category: r.category as GalleryCategory,
    title: r.title ?? undefined,
    uploadedAt: new Date(r.uploaded_at),
  }));
};

export const uploadGalleryImage = async (
  file: File,
  category: GalleryCategory,
  title?: string
): Promise<GalleryItem> => {
  const path = `${category}/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, file);
  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(uploadData.path);

  const { data, error } = await supabase
    .from("gallery")
    .insert({ image_url: publicUrl, image_path: uploadData.path, category, title: title || null })
    .select("*")
    .single();
  if (error) throw error;

  return {
    id: data.id,
    imageUrl: data.image_url,
    imagePath: data.image_path,
    category: data.category,
    title: data.title ?? undefined,
    uploadedAt: new Date(data.uploaded_at),
  };
};

export const deleteGalleryImage = async (item: GalleryItem): Promise<void> => {
  if (item.imagePath) {
    await supabase.storage.from(BUCKET).remove([item.imagePath]).catch(() => undefined);
  }
  const { error } = await supabase.from("gallery").delete().eq("id", item.id);
  if (error) throw error;
};
