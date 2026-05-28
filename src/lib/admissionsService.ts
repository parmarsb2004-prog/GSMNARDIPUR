import { supabase } from "@/supabaseClient";

const BUCKET = "documents";

// Upload a file to Supabase Storage and return public URL
const uploadFile = async (file: File, folder: string, fileName: string): Promise<string | null> => {
  if (!file) return null;
  const path = `${folder}/${Date.now()}_${fileName.replace(/\s+/g, "_")}`;
  const { data, error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
  return publicUrl;
};

export type AdmissionFormData = {
  name: string;
  email: string;
  phone: string;
  dob: string;
  course: string;
  address: string;
  photoFile?: File | null;
  aadharFile?: File | null;
  marksheet10File?: File | null;
  marksheet12File?: File | null;
};

export const submitAdmissionApplication = async (payload: AdmissionFormData) => {
  const folder = payload.name.replace(/\s+/g, "_") + "_" + Date.now();

  // Upload all files in parallel
  const [photo_url, aadhar_url, marksheet_10_url, marksheet_12_url] = await Promise.all([
    payload.photoFile      ? uploadFile(payload.photoFile,      folder, "passport_photo" + getExt(payload.photoFile))      : Promise.resolve(null),
    payload.aadharFile     ? uploadFile(payload.aadharFile,     folder, "aadhar_card"    + getExt(payload.aadharFile))     : Promise.resolve(null),
    payload.marksheet10File? uploadFile(payload.marksheet10File, folder, "marksheet_10th" + getExt(payload.marksheet10File)): Promise.resolve(null),
    payload.marksheet12File? uploadFile(payload.marksheet12File, folder, "marksheet_12th" + getExt(payload.marksheet12File)): Promise.resolve(null),
  ]);

  const { error } = await supabase.from("admissions_applications").insert({
    name:              payload.name,
    email:             payload.email,
    phone:             payload.phone,
    dob:               payload.dob,
    course:            payload.course,
    address:           payload.address,
    photo_url,
    aadhar_url,
    marksheet_10_url,
    marksheet_12_url,
  });

  if (error) throw error;
};

const getExt = (file: File) => {
  const m = file.name.match(/\.[^.]+$/);
  return m ? m[0] : "";
};
