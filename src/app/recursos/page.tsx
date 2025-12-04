import { Navbar } from '@/components/landing/Navbar';
import { createClient } from '@/lib/supabase/server';
import { getPublicProfile, getActiveResources } from '@/lib/supabase/queries';
import Link from 'next/link';
import { Download, FileText, Music, Video, Image, Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import { formatPriceMXN } from '@/lib/utils';
import type { Metadata } from 'next';
import type { SocialLinks } from '@/types';

export const metadata: Metadata = {
  title: 'Recursos | Descarga Guías y Material Educativo',
  description: 'Descarga guías, ebooks y recursos educativos sobre nutrición y salud.',
};

// Configuración dinámica para actualización en tiempo real
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function RecursosPage() {
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  const [profile, resources] = await Promise.all([
    getPublicProfile(supabase, tenantId),
    getActiveResources(supabase, tenantId),
  ]);

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'audio':
        return <Music className="h-8 w-8" />;
      case 'video':
        return <Video className="h-8 w-8" />;
      case 'imagen':
        return <Image className="h-8 w-8" />;
      default:
        return <FileText className="h-8 w-8" />;
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-pink/40 to-pastel-peach/40">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Page Header */}
      <section className="section-spacing pt-32">
        <div className="container-main">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-6">
              Recursos
            </h1>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Adquiere material para mejorar tu nutrición y salud.
            </p>
          </div>

          {/* Resources Grid */}
          {resources.length === 0 ? (
            <div className="text-center py-12">
              <Download className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                Próximamente encontrarás aquí recursos descargables
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {resources.map((resource) => (
                <div
                  key={resource.id}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all overflow-hidden flex flex-col"
                >
                  {/* Thumbnail Image */}
                  {resource.thumbnail_url ? (
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={resource.thumbnail_url}
                        alt={resource.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ) : (
                    <div className="relative h-48 bg-gradient-to-br from-accent-primary/10 to-accent-secondary/10 flex items-center justify-center">
                      <div className="text-accent-primary">{getResourceIcon(resource.resource_type || 'archivo')}</div>
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col">
                    {/* Resource Type Badge */}
                    <div className="mb-3">
                      <span className="inline-block px-3 py-1 bg-accent-primary/10 text-accent-primary text-xs font-semibold rounded-full capitalize">
                        {resource.resource_type || 'archivo'}
                      </span>
                    </div>

                    {/* Title */}
                    <h2 className="text-xl font-heading font-bold text-gray-900 mb-3 line-clamp-2">
                      {resource.title}
                    </h2>

                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
                      {resource.description}
                    </p>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      {/* Price */}
                      <div className="text-2xl font-bold text-accent-primary">
                        {resource.price === 0 ? (
                          <span className="text-green-600">GRATIS</span>
                        ) : (
                          formatPriceMXN(resource.price)
                        )}
                      </div>

                      {/* CTA Button */}
                      <Link
                        href={`/recursos/checkout/${resource.id}`}
                        className="bg-accent-primary text-white px-6 py-2.5 rounded-full font-semibold hover:bg-accent-primary/90 transition-all shadow-md hover:shadow-lg"
                      >
                        Adquirir
                      </Link>
                    </div>

                    {/* Downloads Count */}
                    <div className="mt-3 text-xs text-gray-500 text-center">
                      {resource.downloads_count || 0} descargas
                    </div>
                  </div>
                </div>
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
              <h3 className="text-xl font-heading font-bold mb-4">
                {profile?.full_name || 'Mi Nutrióloga'}
              </h3>
              <p className="text-white/80 text-sm mb-4">
                {profile?.bio?.slice(0, 100) ||
                  'Experta en nutrición personalizada comprometida con tu salud y bienestar.'}
                {profile?.bio && profile.bio.length > 100 && '...'}
              </p>

              {/* Social Links */}
              {profile?.social_links && Object.keys(profile.social_links as SocialLinks).some(key => (profile.social_links as any)?.[key]) && (
                <div className="mt-4">
                  <h4 className="text-lg font-semibold mb-3">Sígueme</h4>
                  <div className="flex gap-3">
                    {(profile.social_links as SocialLinks).instagram && <a href={(profile.social_links as SocialLinks).instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Instagram"><Instagram className="h-5 w-5" /></a>}
                    {(profile.social_links as SocialLinks).facebook && <a href={(profile.social_links as SocialLinks).facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Facebook"><Facebook className="h-5 w-5" /></a>}
                    {(profile.social_links as SocialLinks).linkedin && <a href={(profile.social_links as SocialLinks).linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="LinkedIn"><Linkedin className="h-5 w-5" /></a>}
                    {(profile.social_links as SocialLinks).twitter && <a href={(profile.social_links as SocialLinks).twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Twitter"><Twitter className="h-5 w-5" /></a>}
                    {(profile.social_links as SocialLinks).tiktok && <a href={(profile.social_links as SocialLinks).tiktok} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="TikTok"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg></a>}
                    {(profile.social_links as SocialLinks).youtube && <a href={(profile.social_links as SocialLinks).youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="YouTube"><Youtube className="h-5 w-5" /></a>}
                  </div>
                </div>
              )}
            </div>

            {/* Column 2 */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <a href="/" className="hover:text-white transition-colors">
                    Inicio
                  </a>
                </li>
                <li>
                  <a href="/calculadoras" className="hover:text-white transition-colors">
                    Calculadoras
                  </a>
                </li>
                <li>
                  <a href="/blog" className="hover:text-white transition-colors">
                    Blog
                  </a>
                </li>
                <li><a href="/promociones" className="hover:text-white transition-colors">Promociones</a></li>

                <li>
                  <a href="/portal-cliente" className="hover:text-white transition-colors">
                    Portal de Clientes
                  </a>
                </li>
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
                    <a
                      href={`mailto:${profile.email}`}
                      className="hover:text-white transition-colors"
                    >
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
              <a
                href="https://devri.com.mx"
                target="_blank"
                className="text-white hover:underline font-semibold"
              >
                DEVRI
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
