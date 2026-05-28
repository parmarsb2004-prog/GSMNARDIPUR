-- Gallery table
CREATE TABLE IF NOT EXISTS public.gallery (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  image_url   TEXT NOT NULL,
  image_path  TEXT,
  category    TEXT NOT NULL CHECK (category IN ('Campus', 'Events', 'Classroom', 'Visit', 'Shram')),
  title       TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Disable RLS (admin-managed, public read — simplest approach)
ALTER TABLE public.gallery DISABLE ROW LEVEL SECURITY;
