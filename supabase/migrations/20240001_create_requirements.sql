-- Create requirements table for GSM Nardipur
CREATE TABLE IF NOT EXISTS public.requirements (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT NOT NULL,
  category    TEXT NOT NULL,
  description TEXT NOT NULL,
  deadline    DATE,
  status      TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.requirements ENABLE ROW LEVEL SECURITY;

-- Public can read active requirements
CREATE POLICY "Public can view active requirements"
  ON public.requirements
  FOR SELECT
  USING (status = 'active');

-- Authenticated admin can do everything
CREATE POLICY "Admin full access"
  ON public.requirements
  FOR ALL
  USING (auth.role() = 'authenticated');
