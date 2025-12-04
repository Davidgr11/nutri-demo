import { Navbar } from '@/components/landing/Navbar';
import { createClient } from '@/lib/supabase/server';
import { getPublicProfile, getPublishedBlogPosts } from '@/lib/supabase/queries';
import Link from 'next/link';
import { Calendar, ArrowRight, Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import type { Metadata } from 'next';
import type { SocialLinks } from '@/types';

export const metadata: Metadata = {
  title: 'Blog | Consejos de Nutrición y Salud',
  description: 'Lee nuestros artículos sobre nutrición, salud y bienestar.',
};

// Configuración dinámica para actualización en tiempo real
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BlogPage() {
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  const [profile, blogPosts] = await Promise.all([
    getPublicProfile(supabase, tenantId),
    getPublishedBlogPosts(supabase, tenantId),
  ]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-mint/40 to-pastel-pink/40">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Page Header */}
      <section className="section-spacing pt-32">
        <div className="container-main">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-6">
              Blog
            </h1>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Consejos, recetas y artículos sobre nutrición y salud.
            </p>
          </div>

          {/* Blog Posts Grid */}
          {blogPosts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                Próximamente encontrarás aquí artículos sobre nutrición y salud
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {blogPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden"
                >
                  {/* Cover Image */}
                  {post.cover_image_url && (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6">
                    {/* Category */}
                    {post.category && (
                      <div className="mb-3">
                        <span className="inline-block px-3 py-1 bg-accent-primary/10 text-accent-primary text-xs font-semibold rounded-full">
                          {post.category}
                        </span>
                      </div>
                    )}

                    {/* Title */}
                    <h2 className="text-xl font-heading font-bold text-gray-900 mb-3 group-hover:text-accent-primary transition-colors line-clamp-2">
                      {post.title}
                    </h2>

                    {/* Excerpt */}
                    {post.excerpt && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-gray-500 text-xs">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(post.published_at || post.created_at)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-accent-primary text-sm font-semibold group-hover:gap-2 transition-all">
                        Leer más
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-accent-primary to-accent-secondary text-white py-12 mt-16">
        <div className="container-main">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Column 1 */}
            <div>
              <h3 className="text-xl font-heading font-bold mb-4">{profile?.full_name || 'Mi Nutrióloga'}</h3>
              <p className="text-white/80 text-sm mb-4">
                {profile?.bio?.slice(0, 100) || 'Experta en nutrición personalizada comprometida con tu salud y bienestar.'}
                {profile?.bio && profile.bio.length > 100 && '...'}
              </p>

              {/* Social Links */}
              {profile?.social_links && Object.keys(profile.social_links as SocialLinks).some(key => (profile.social_links as any)?.[key]) && (
                <div className="mt-4">
                  <h4 className="text-lg font-semibold mb-3">Sígueme</h4>
                  <div className="flex gap-3">
                    {(profile.social_links as SocialLinks).instagram && (
                      <a
                        href={(profile.social_links as SocialLinks).instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="Instagram"
                      >
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).facebook && (
                      <a
                        href={(profile.social_links as SocialLinks).facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="Facebook"
                      >
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).linkedin && (
                      <a
                        href={(profile.social_links as SocialLinks).linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="LinkedIn"
                      >
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).twitter && (
                      <a
                        href={(profile.social_links as SocialLinks).twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="Twitter"
                      >
                        <Twitter className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).tiktok && (
                      <a
                        href={(profile.social_links as SocialLinks).tiktok}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="TikTok"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                        </svg>
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).youtube && (
                      <a
                        href={(profile.social_links as SocialLinks).youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110"
                        aria-label="YouTube"
                      >
                        <Youtube className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Column 2 */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><a href="/" className="hover:text-white transition-colors">Inicio</a></li>
                <li><a href="/calculadoras" className="hover:text-white transition-colors">Calculadoras</a></li>
                <li><a href="/recursos" className="hover:text-white transition-colors">Recursos</a></li>
                <li><a href="/promociones" className="hover:text-white transition-colors">Promociones</a></li>
                <li><a href="/portal-cliente" className="hover:text-white transition-colors">Portal de Clientes</a></li>
              </ul>
            </div>

            {/* Column 3 */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Contacto</h4>
              <ul className="space-y-2 text-sm text-white/80">
                {profile?.phone && (
                  <li>
                    <a href={`tel:${profile.phone}`} className="hover:text-white transition-colors">
                      {profile.phone}
                    </a>
                  </li>
                )}
                {profile?.email && (
                  <li>
                    <a href={`mailto:${profile.email}`} className="hover:text-white transition-colors">
                      {profile.email}
                    </a>
                  </li>
                )}
                {profile?.office_address && (
                  <li className="text-white/80">
                    {profile.office_address}
                    {profile.office_maps_url && (
                      <div className="mt-1">
                        <a
                          href={profile.office_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white hover:underline text-xs"
                        >
                          Ver en Maps →
                        </a>
                      </div>
                    )}
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/20 pt-8 text-center">
            <p className="text-white/90">
              © {new Date().getFullYear()} {profile?.full_name || 'Todos los derechos reservados'}
            </p>
            <p className="text-sm text-white/70 mt-2">
              Creado con ❤️ por{' '}
              <a href="https://devri.com.mx" target="_blank" className="text-white hover:underline font-semibold">
                DEVRI
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
