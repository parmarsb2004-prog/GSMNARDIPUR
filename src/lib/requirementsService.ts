import { supabase } from "@/supabaseClient";

export type RequirementCategory = "Job" | "Admission" | "Tender" | "Notice" | "Other";

export type Requirement = {
  id: string;
  title: string;
  category: RequirementCategory;
  description: string;
  lastDate: Date;
  active: boolean;
  documentUrl?: string;
  createdAt?: Date;
};

export type RequirementPayload = {
  title: string;
  category: RequirementCategory;
  description: string;
  lastDate: Date;
  active: boolean;
  documentFile?: File | null;
  existingDocumentUrl?: string;
};

const BUCKET = "requirement-docs";

const uploadDocument = async (file: File): Promise<string> => {
  const path = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
  const { data, error } = await supabase.storage.from(BUCKET).upload(path, file);
  if (error) throw error;
  const { data: { publicUrl } } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
  return publicUrl;
};

const buildRequirementFields = async (payload: RequirementPayload, existingDocUrl?: string) => {
  let documentUrl = existingDocUrl ?? null;
  if (payload.documentFile) {
    documentUrl = await uploadDocument(payload.documentFile);
  }
  return {
    title: payload.title,
    category: payload.category,
    description: payload.description,
    deadline: payload.lastDate.toISOString().split("T")[0],
    status: payload.active ? "active" : "inactive",
    document_url: documentUrl,
  };
};

const mapRow = (row: Record<string, unknown>): Requirement => ({
  id: row.id as string,
  title: (row.title as string) || "",
  category: (row.category as RequirementCategory) || "Other",
  description: (row.description as string) || "",
  lastDate: row.deadline ? new Date(row.deadline as string) : new Date(),
  active: row.status === "active",
  documentUrl: (row.document_url as string) || undefined,
  createdAt: row.created_at ? new Date(row.created_at as string) : undefined,
});

const compareRequirementsByCreation = (a: Requirement, b: Requirement) => {
  const aTime = a.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
  const bTime = b.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER;

  if (aTime !== bTime) {
    return aTime - bTime;
  }

  return a.id.localeCompare(b.id);
};

const mapRows = (rows: Record<string, unknown>[]): Requirement[] =>
  rows.map(mapRow).sort(compareRequirementsByCreation);

export const fetchActiveRequirements = async (): Promise<Requirement[]> => {
  const { data, error } = await supabase
    .from("requirements")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw error;
  return mapRows(data ?? []);
};

export const fetchAllRequirements = async (): Promise<Requirement[]> => {
  const { data, error } = await supabase
    .from("requirements")
    .select("*")
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw error;
  return mapRows(data ?? []);
};

export const createRequirement = async (payload: RequirementPayload): Promise<Requirement> => {
  const row = {
    ...(await buildRequirementFields(payload)),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await supabase
    .from("requirements")
    .insert(row)
    .select("*")
    .single();
  if (error) throw error;
  return mapRow(data);
};

export const updateRequirement = async (id: string, payload: RequirementPayload): Promise<void> => {
  const row = {
    ...(await buildRequirementFields(payload, payload.existingDocumentUrl)),
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from("requirements").update(row).eq("id", id);
  if (error) throw error;
};

export const deleteRequirement = async (id: string): Promise<void> => {
  const { error } = await supabase.from("requirements").delete().eq("id", id);
  if (error) throw error;
};

export const toggleRequirementStatus = async (id: string, active: boolean): Promise<void> => {
  const { error } = await supabase
    .from("requirements")
    .update({ status: active ? "active" : "inactive", updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
};
