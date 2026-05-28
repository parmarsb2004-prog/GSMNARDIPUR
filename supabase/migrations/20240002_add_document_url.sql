-- Add document_url column to requirements table
ALTER TABLE public.requirements ADD COLUMN IF NOT EXISTS document_url TEXT;
