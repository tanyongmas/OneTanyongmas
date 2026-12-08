-- ============================================================================
-- OneTanyongmas Executive Portal - Initial Database Schema, RLS & Seed Data
-- เทศบาลตำบลตันหยงมัส
-- ============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

-- Profiles: เชื่อมกับ auth.users ของ Supabase
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  position_title TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL CHECK (role IN ('admin', 'mayor', 'deputy_mayor')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Categories: หมวดหมู่ตามกอง/สำนัก หรือภารกิจ
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'Folder',
  color TEXT NOT NULL DEFAULT '#0F5132',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Apps: รายการเว็บแอปพลิเคชันเดิมที่นำมารวม
CREATE TABLE IF NOT EXISTS public.apps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Globe',
  open_mode TEXT NOT NULL DEFAULT 'iframe' CHECK (open_mode IN ('iframe', 'new_tab')),
  allowed_roles TEXT[] NOT NULL DEFAULT ARRAY['admin', 'mayor', 'deputy_mayor']::TEXT[],
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User Pinned Apps: ระบบที่ผู้บริหารปักหมุดไว้ใช้บ่อย
CREATE TABLE IF NOT EXISTS public.user_pinned_apps (
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  app_id UUID NOT NULL REFERENCES public.apps(id) ON DELETE CASCADE,
  pinned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, app_id)
);

-- Access Logs: บันทึกประวัติการเข้าใช้งาน
CREATE TABLE IF NOT EXISTS public.access_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  app_id UUID REFERENCES public.apps(id) ON DELETE SET NULL,
  action TEXT NOT NULL CHECK (action IN ('login', 'open_app')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 2. Helper Functions & Triggers
-- ----------------------------------------------------------------------------

-- ป้องกัน infinite recursion ใน RLS โดยใช้ SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_apps_updated_at ON public.apps;
CREATE TRIGGER trg_apps_updated_at
  BEFORE UPDATE ON public.apps
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Row Level Security (RLS)
-- ----------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_pinned_apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update profiles"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Categories Policies
CREATE POLICY "Authenticated users can view categories"
  ON public.categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Apps Policies
CREATE POLICY "Users view active apps matching their role"
  ON public.apps FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR (
      is_active = true
      AND public.get_my_role() = ANY(allowed_roles)
    )
  );

CREATE POLICY "Admins can insert apps"
  ON public.apps FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update apps"
  ON public.apps FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete apps"
  ON public.apps FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Pinned Apps Policies
CREATE POLICY "Users manage own pinned apps"
  ON public.user_pinned_apps FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Access Logs Policies
CREATE POLICY "Users can insert own access logs"
  ON public.access_logs FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view access logs"
  ON public.access_logs FOR SELECT
  TO authenticated
  USING (public.is_admin() OR user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- 4. Seed Data (หมวดหมู่และเว็บแอปเดิม 3 ระบบของเทศบาลตำบลตันหยงมัส)
-- ----------------------------------------------------------------------------

WITH inserted_cats AS (
  INSERT INTO public.categories (name, description, icon, color, sort_order)
  VALUES
    ('ป้องกันและบรรเทาสาธารณภัย', 'สำนักปลัด — เฝ้าระวังภัยพิบัติและสถานการณ์ฉุกเฉิน', 'CloudRain', '#0284C7', 1),
    ('สวัสดิการสังคมและคุณภาพชีวิต', 'กองสวัสดิการสังคม — ดูแลผู้พิการ ผู้สูงอายุ และกลุ่มเปราะบาง', 'HeartHandshake', '#0F5132', 2),
    ('โครงสร้างพื้นฐานและสาธารณูปโภค', 'กองช่าง — ไฟฟ้าสาธารณะ ถนน และระบบแจ้งซ่อม', 'Lightbulb', '#B08D26', 3)
  ON CONFLICT DO NOTHING
  RETURNING id, name
)
INSERT INTO public.apps (category_id, name, short_name, description, url, icon, open_mode, allowed_roles, is_active, sort_order)
SELECT
  c.id,
  v.name,
  v.short_name,
  v.description,
  v.url,
  v.icon,
  'iframe',
  ARRAY['admin', 'mayor', 'deputy_mayor']::TEXT[],
  true,
  v.sort_order
FROM (
  VALUES
    (
      'ป้องกันและบรรเทาสาธารณภัย',
      'ระบบรายงานสถานการณ์น้ำท่วมเทศบาลตำบลตันหยงมัส',
      'เฝ้าน้ำหยงมัส',
      'ติดตามระดับน้ำ สถานการณ์น้ำท่วม และจุดเฝ้าระวังในเขตเทศบาลตำบลตันหยงมัสแบบเรียลไทม์',
      'https://tanyongmasflood.pages.dev/',
      'Waves',
      1
    ),
    (
      'สวัสดิการสังคมและคุณภาพชีวิต',
      'ระบบติดตามและดูแลผู้พิการและกลุ่มเปราะบางระดับท้องถิ่น',
      'TMCare',
      'ฐานข้อมูลการลงพื้นที่ เยี่ยมบ้าน และติดตามความช่วยเหลือผู้พิการและกลุ่มเปราะบาง (TMCare)',
      'https://tanyongmas.github.io/TMCare/',
      'HeartHandshake',
      2
    ),
    (
      'โครงสร้างพื้นฐานและสาธารณูปโภค',
      'ระบบ Dashboard แจ้งซ่อมปัญหาไฟสาธารณะ',
      'SmartLight',
      'แดชบอร์ดติดตามสถานะการแจ้งซ่อมไฟฟ้าสาธารณะและความคืบหน้าการแก้ไขปัญหาในพื้นที่',
      'https://tanyongmas.github.io/SmartLight/dashboard.html',
      'Lightbulb',
      3
    )
) AS v(cat_name, name, short_name, description, url, icon, sort_order)
JOIN public.categories c ON c.name = v.cat_name;
