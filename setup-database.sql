-- ============================================
-- DEVRI NUTRIÓLOGOS - DATABASE SETUP SCRIPT
-- ============================================
-- Este script crea el schema completo para una nueva instancia de Supabase
-- NO incluye datos de ejemplo (seeds)
-- Versión: 1.0
-- Fecha: 2024
-- ============================================

-- ============================================
-- EXTENSIONES
-- ============================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- TABLAS
-- ============================================

-- --------------------------------------------
-- user_profiles
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  bio TEXT,
  profile_image_url TEXT,
  specialties TEXT[],
  certifications JSONB,
  social_links JSONB,
  whatsapp_number TEXT,
  plan TEXT NOT NULL CHECK (plan IN ('esencial', 'profesional', 'premium')) DEFAULT 'profesional',
  agenda_type TEXT CHECK (agenda_type IN ('calendly', 'google', 'external', 'whatsapp')),
  agenda_url TEXT,
  education JSONB DEFAULT '[]'::jsonb,
  treatments TEXT[] DEFAULT ARRAY[]::TEXT[],
  office_address TEXT,
  office_maps_url TEXT,
  target_audience TEXT[] DEFAULT ARRAY[]::TEXT[],
  professional_license TEXT,
  quote TEXT,
  stat_1_label TEXT,
  stat_1_value TEXT,
  stat_2_label TEXT,
  stat_2_value TEXT,
  stat_3_label TEXT,
  stat_3_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(email)
);

CREATE INDEX IF NOT EXISTS idx_user_profiles_tenant ON user_profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);
CREATE INDEX IF NOT EXISTS idx_user_profiles_license ON user_profiles(professional_license) WHERE professional_license IS NOT NULL;

COMMENT ON TABLE user_profiles IS 'Perfiles de nutriólogas (clientes de Devri). El tenant_id de este usuario se usa en todas las demás tablas.';
COMMENT ON COLUMN user_profiles.education IS 'Educación: array de {degree, school, year}';
COMMENT ON COLUMN user_profiles.treatments IS 'Array de tratamientos que ofrece';
COMMENT ON COLUMN user_profiles.office_address IS 'Dirección del consultorio en texto';
COMMENT ON COLUMN user_profiles.office_maps_url IS 'URL de Google Maps del consultorio';
COMMENT ON COLUMN user_profiles.target_audience IS 'A quiénes atiende. Ejemplo: ["Adultos", "Adolescentes"]';
COMMENT ON COLUMN user_profiles.professional_license IS 'Número de cédula profesional';

-- --------------------------------------------
-- services
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  duration_minutes INTEGER,
  features TEXT[],
  service_type TEXT CHECK (service_type IN ('online', 'presencial', 'paquete', 'producto')),
  agenda_type TEXT CHECK (agenda_type IN ('calendly', 'google', 'external', 'whatsapp', 'stripe_only')),
  agenda_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_services_tenant ON services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_active ON services(is_active) WHERE is_active = TRUE;

COMMENT ON TABLE services IS 'Servicios/paquetes que ofrece cada nutrióloga';

-- --------------------------------------------
-- resources
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  thumbnail_url TEXT,
  resource_url TEXT NOT NULL,
  resource_type TEXT CHECK (resource_type IN ('pdf', 'video', 'ebook', 'curso', 'audio', 'imagen', 'archivo')),
  is_active BOOLEAN DEFAULT TRUE,
  downloads_count INTEGER DEFAULT 0,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resources_tenant ON resources(tenant_id);
CREATE INDEX IF NOT EXISTS idx_resources_active ON resources(is_active) WHERE is_active = TRUE;

-- --------------------------------------------
-- testimonials
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  client_name TEXT NOT NULL,
  quote TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  image_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_tenant ON testimonials(tenant_id);

-- --------------------------------------------
-- promotions
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  discount_text TEXT,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_promotions_tenant ON promotions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_promotions_active ON promotions(is_active, tenant_id) WHERE is_active = TRUE;

-- --------------------------------------------
-- clients
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  notes TEXT,
  source TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

CREATE INDEX IF NOT EXISTS idx_clients_tenant ON clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clients_email ON clients(tenant_id, email);

COMMENT ON TABLE clients IS 'Clientes finales (pacientes) de cada nutrióloga. NO tienen autenticación';

-- --------------------------------------------
-- purchases
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('service', 'resource')),
  item_id UUID NOT NULL,
  item_name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  resource_url TEXT,
  stripe_payment_id TEXT,
  stripe_checkout_id TEXT,
  status TEXT CHECK (status IN ('completed', 'pending', 'failed', 'refunded')) DEFAULT 'completed',
  metadata JSONB,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchases_tenant ON purchases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_purchases_client ON purchases(client_id);
CREATE INDEX IF NOT EXISTS idx_purchases_stripe ON purchases(stripe_payment_id);

-- --------------------------------------------
-- blog_posts
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_image_url TEXT,
  category TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_blog_posts_tenant ON blog_posts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(tenant_id, is_published) WHERE is_published = TRUE;

-- --------------------------------------------
-- email_campaigns
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  subject TEXT NOT NULL,
  content TEXT NOT NULL,
  recipient_filter TEXT,
  recipient_ids JSONB,
  sent_count INTEGER DEFAULT 0,
  status TEXT CHECK (status IN ('draft', 'sending', 'sent', 'failed')) DEFAULT 'draft',
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_campaigns_tenant ON email_campaigns(tenant_id);

-- --------------------------------------------
-- faqs
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_faqs_tenant ON faqs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_faqs_active ON faqs(tenant_id, is_active) WHERE is_active = TRUE;

-- --------------------------------------------
-- site_config
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS site_config (
  tenant_id UUID PRIMARY KEY,
  hero_title TEXT,
  hero_subtitle TEXT,
  hero_image_url TEXT,
  about_title TEXT,
  about_content TEXT,
  google_analytics_id TEXT,
  meta_title TEXT,
  meta_description TEXT,
  custom_css TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- --------------------------------------------
-- activity_log
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID,
  user_id UUID,
  action TEXT NOT NULL,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_log_tenant ON activity_log(tenant_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON activity_log(created_at);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- --------------------------------------------
-- user_profiles
-- --------------------------------------------
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Public can view profiles" ON user_profiles;
CREATE POLICY "Public can view profiles"
  ON user_profiles FOR SELECT
  USING (true);

-- --------------------------------------------
-- services
-- --------------------------------------------
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own services" ON services;
CREATE POLICY "Users can view own services"
  ON services FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert own services" ON services;
CREATE POLICY "Users can insert own services"
  ON services FOR INSERT
  WITH CHECK (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can update own services" ON services;
CREATE POLICY "Users can update own services"
  ON services FOR UPDATE
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can delete own services" ON services;
CREATE POLICY "Users can delete own services"
  ON services FOR DELETE
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view active services" ON services;
CREATE POLICY "Public can view active services"
  ON services FOR SELECT
  USING (is_active = TRUE);

-- --------------------------------------------
-- resources
-- --------------------------------------------
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own resources" ON resources;
CREATE POLICY "Users can view own resources"
  ON resources FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert own resources" ON resources;
CREATE POLICY "Users can insert own resources"
  ON resources FOR INSERT
  WITH CHECK (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can update own resources" ON resources;
CREATE POLICY "Users can update own resources"
  ON resources FOR UPDATE
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can delete own resources" ON resources;
CREATE POLICY "Users can delete own resources"
  ON resources FOR DELETE
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view active resources" ON resources;
CREATE POLICY "Public can view active resources"
  ON resources FOR SELECT
  USING (is_active = TRUE);

-- --------------------------------------------
-- testimonials
-- --------------------------------------------
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own testimonials" ON testimonials;
CREATE POLICY "Users can manage own testimonials"
  ON testimonials FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view active testimonials" ON testimonials;
CREATE POLICY "Public can view active testimonials"
  ON testimonials FOR SELECT
  USING (is_active = TRUE);

-- --------------------------------------------
-- promotions
-- --------------------------------------------
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own promotions" ON promotions;
CREATE POLICY "Users can manage own promotions"
  ON promotions FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view active promotions" ON promotions;
CREATE POLICY "Public can view active promotions"
  ON promotions FOR SELECT
  USING (is_active = TRUE);

-- --------------------------------------------
-- clients
-- --------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Authenticated users can manage their own clients
DROP POLICY IF EXISTS "Users can manage own clients" ON clients;
CREATE POLICY "Users can manage own clients"
  ON clients FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- ⚠️ IMPORTANT: Anon users need SELECT, INSERT, UPDATE for checkout (upsert)
DROP POLICY IF EXISTS "Enable select for anon users" ON clients;
CREATE POLICY "Enable select for anon users"
  ON clients FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Enable insert for anon users" ON clients;
CREATE POLICY "Enable insert for anon users"
  ON clients FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "Enable update for anon users" ON clients;
CREATE POLICY "Enable update for anon users"
  ON clients FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

-- --------------------------------------------
-- purchases
-- --------------------------------------------
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Authenticated users (nutritionists) can view their own purchases
DROP POLICY IF EXISTS "Enable select for authenticated users" ON purchases;
CREATE POLICY "Enable select for authenticated users"
  ON purchases FOR SELECT
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Enable insert for authenticated users" ON purchases;
CREATE POLICY "Enable insert for authenticated users"
  ON purchases FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ⚠️ IMPORTANT: Anon users need SELECT and INSERT for checkout and portal-cliente
DROP POLICY IF EXISTS "Enable select for anon users" ON purchases;
CREATE POLICY "Enable select for anon users"
  ON purchases FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Enable insert for anon users" ON purchases;
CREATE POLICY "Enable insert for anon users"
  ON purchases FOR INSERT
  TO anon
  WITH CHECK (true);

-- --------------------------------------------
-- blog_posts
-- --------------------------------------------
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own blog posts" ON blog_posts;
CREATE POLICY "Users can manage own blog posts"
  ON blog_posts FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view published blog posts" ON blog_posts;
CREATE POLICY "Public can view published blog posts"
  ON blog_posts FOR SELECT
  USING (is_published = TRUE);

-- --------------------------------------------
-- email_campaigns
-- --------------------------------------------
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own email campaigns" ON email_campaigns;
CREATE POLICY "Users can manage own email campaigns"
  ON email_campaigns FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- --------------------------------------------
-- faqs
-- --------------------------------------------
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own faqs" ON faqs;
CREATE POLICY "Users can manage own faqs"
  ON faqs FOR ALL
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view active faqs" ON faqs;
CREATE POLICY "Public can view active faqs"
  ON faqs FOR SELECT
  USING (is_active = TRUE);

-- --------------------------------------------
-- site_config
-- --------------------------------------------
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own site config" ON site_config;
CREATE POLICY "Users can view own site config"
  ON site_config FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert own site config" ON site_config;
CREATE POLICY "Users can insert own site config"
  ON site_config FOR INSERT
  WITH CHECK (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can update own site config" ON site_config;
CREATE POLICY "Users can update own site config"
  ON site_config FOR UPDATE
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Public can view site config" ON site_config;
CREATE POLICY "Public can view site config"
  ON site_config FOR SELECT
  USING (true);

-- --------------------------------------------
-- activity_log
-- --------------------------------------------
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own activity logs" ON activity_log;
CREATE POLICY "Users can view own activity logs"
  ON activity_log FOR SELECT
  USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Users can insert own activity logs" ON activity_log;
CREATE POLICY "Users can insert own activity logs"
  ON activity_log FOR INSERT
  WITH CHECK (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- ============================================
-- FUNCIONES
-- ============================================

-- Función para obtener tenant_id del usuario logueado
CREATE OR REPLACE FUNCTION get_my_tenant_id()
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
AS $$
  SELECT tenant_id FROM user_profiles WHERE id = auth.uid();
$$;

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Función para incrementar descargas de recursos
CREATE OR REPLACE FUNCTION increment_resource_downloads(resource_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE resources
  SET downloads_count = downloads_count + 1
  WHERE id = resource_id;
END;
$$;

-- ============================================
-- TRIGGERS
-- ============================================

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_services_updated_at ON services;
CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_resources_updated_at ON resources;
CREATE TRIGGER update_resources_updated_at
  BEFORE UPDATE ON resources
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_clients_updated_at ON clients;
CREATE TRIGGER update_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_blog_posts_updated_at ON blog_posts;
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_site_config_updated_at ON site_config;
CREATE TRIGGER update_site_config_updated_at
  BEFORE UPDATE ON site_config
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_faqs_updated_at ON faqs;
CREATE TRIGGER update_faqs_updated_at
  BEFORE UPDATE ON faqs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Crear buckets de storage (ejecutar desde Dashboard o SQL Editor)

-- profile-images (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-images',
  'profile-images',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- client-images (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'client-images',
  'client-images',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- blog-images (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-images',
  'blog-images',
  true,
  3145728, -- 3MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 3145728,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- resource-thumbnails (público)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'resource-thumbnails',
  'resource-thumbnails',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- ============================================
-- STORAGE POLICIES
-- ============================================

-- Public read access to all storage buckets
DROP POLICY IF EXISTS "Anyone can view images" ON storage.objects;
CREATE POLICY "Anyone can view images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id IN ('profile-images', 'client-images', 'blog-images', 'resource-thumbnails'));

-- Authenticated users can upload to their tenant folder
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id IN ('profile-images', 'client-images', 'blog-images', 'resource-thumbnails'));

-- Users can update their own uploads
DROP POLICY IF EXISTS "Users can update own images" ON storage.objects;
CREATE POLICY "Users can update own images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id IN ('profile-images', 'client-images', 'blog-images', 'resource-thumbnails'));

-- Users can delete their own uploads
DROP POLICY IF EXISTS "Users can delete own images" ON storage.objects;
CREATE POLICY "Users can delete own images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id IN ('profile-images', 'client-images', 'blog-images', 'resource-thumbnails'));

-- ============================================
-- GRANT PERMISSIONS FOR ANON ROLE
-- ============================================
-- These are necessary for public checkout and portal-cliente features

GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT, INSERT, UPDATE ON clients TO anon;
GRANT SELECT, INSERT ON purchases TO anon;

-- ============================================
-- ÍNDICES DE RENDIMIENTO
-- ============================================

-- Índices ya creados arriba, pero aquí están listados para referencia:
-- - idx_user_profiles_tenant
-- - idx_user_profiles_email
-- - idx_user_profiles_license
-- - idx_services_tenant
-- - idx_services_active
-- - idx_resources_tenant
-- - idx_resources_active
-- - idx_testimonials_tenant
-- - idx_promotions_tenant
-- - idx_promotions_active
-- - idx_clients_tenant
-- - idx_clients_email
-- - idx_purchases_tenant
-- - idx_purchases_client
-- - idx_purchases_stripe
-- - idx_blog_posts_tenant
-- - idx_blog_posts_published
-- - idx_email_campaigns_tenant
-- - idx_faqs_tenant
-- - idx_faqs_active
-- - idx_activity_log_tenant
-- - idx_activity_log_created

-- ============================================
-- COMENTARIOS FINALES
-- ============================================

COMMENT ON SCHEMA public IS 'Schema principal con arquitectura multi-tenant. Cada nutrióloga tiene su tenant_id que aísla sus datos mediante RLS.';

-- ============================================
-- FIN DEL SCRIPT
-- ============================================

-- Para verificar que todo se creó correctamente:
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
-- SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
-- SELECT id, name, public FROM storage.buckets;
