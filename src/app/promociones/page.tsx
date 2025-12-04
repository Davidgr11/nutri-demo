import { Navbar } from '@/components/landing/Navbar';
import { createClient } from '@/lib/supabase/server';
import { getPublicProfile, getActivePromotions } from '@/lib/supabase/queries';
import { Sparkles, Tag, Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import type { Metadata } from 'next';
import { isFeatureAvailable, type PlanType } from '@/lib/utils/plan-access';
import type { SocialLinks } from '@/types';

export const metadata: Metadata = {
  title: 'Promociones Especiales | Ofertas Exclusivas',
  description: 'Descubre nuestras promociones y ofertas especiales en servicios nutricionales.',
};

// Configuración dinámica para actualización en tiempo real
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function PromocionesPage() {
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  const [profile, promotions] = await Promise.all([
    getPublicProfile(supabase, tenantId),
    getActivePromotions(supabase, tenantId),
  ]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-mint/40 via-white to-pastel-pink/40">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Page Header */}
      <section className="section-spacing pt-32 pb-12">
        <div className="container-main">
          <div className="text-center mb-16">
            {/* Floating badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-primary to-pink-500 text-white rounded-full mb-6 animate-pulse shadow-lg">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-semibold">Ofertas Especiales</span>
              <Sparkles className="h-4 w-4" />
            </div>

            <h1 className="text-5xl md:text-7xl font-heading font-bold text-gray-900 mb-6 bg-clip-text">
              Promociones
            </h1>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Aprovecha las ofertas exclusivas y comienza tu transformación nutricional hoy.
            </p>
          </div>

          {/* Promotions Grid */}
          {promotions.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-block p-6 bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg">
                <Tag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg font-medium">
                  Por el momento no hay promociones disponibles
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  Regresa pronto para ver nuestras ofertas especiales
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {promotions.map((promotion, index) => {
                // Alternate soft gradient colors
                const gradients = [
                  'from-pastel-pink/80 to-pastel-peach/80',
                  'from-pastel-lavender/80 to-pastel-sky/80',
                  'from-pastel-mint/80 to-pastel-sky/80',
                  'from-pastel-peach/80 to-pastel-pink/80',
                ];
                const gradient = gradients[index % gradients.length];

                return (
                  <div
                    key={promotion.id}
                    className="group relative bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                  >
                    {/* Decorative gradient header */}
                    <div className={`h-28 bg-gradient-to-br ${gradient} relative`}>
                      {/* Discount badge */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-white px-5 py-2.5 rounded-full shadow-md">
                          <span className="text-xl font-bold text-accent-primary">
                            {promotion.discount_text}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                      <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4 group-hover:text-accent-primary transition-colors">
                        {promotion.title}
                      </h2>

                      <p className="text-gray-600 leading-relaxed mb-6 text-justify">
                        {promotion.description}
                      </p>

                      {/* WhatsApp button */}
                      {profile?.whatsapp_number && (
                        <div className="pt-4 border-t border-gray-100">
                          <a
                            href={`https://wa.me/${profile.whatsapp_number}?text=${encodeURIComponent(`Hola, vi la promoción ${promotion.title} y estoy interesado`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full bg-pastel-lavender hover:bg-pastel-peach font-semibold py-3 px-4 rounded-full text-center transition-all shadow-md hover:shadow-lg"
                          >
                            Me interesa
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Hover effect overlay */}
                    <div className="absolute inset-0 border-2 border-transparent group-hover:border-accent-primary rounded-3xl transition-all duration-300 pointer-events-none"></div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </section>

      {/* Decorative elements */}
      <div className="fixed top-20 right-10 w-72 h-72 bg-gradient-to-br from-accent-primary/5 to-pink-500/5 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="fixed bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-purple-500/5 to-blue-500/5 rounded-full blur-3xl pointer-events-none -z-10"></div>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-accent-primary to-accent-secondary text-white py-16 mt-20">
        <div className="container-main">
          {/* Footer Content */}
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Column 1 */}
            <div>
              <h3 className="text-xl font-heading font-bold mb-4">{profile?.full_name || 'Mi Nutrióloga'}</h3>
              <p className="text-sm text-white/80 mb-4">
                {profile?.bio?.slice(0, 100) || 'Experta en nutrición personalizada comprometida con tu salud y bienestar.'}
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
              <h4 className="text-xl font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><a href="/" className="hover:text-white transition-colors">Inicio</a></li>
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'calculadoras') && (
                  <li><a href="/calculadoras" className="hover:text-white transition-colors">Calculadoras</a></li>
                )}
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'blog') && (
                  <li><a href="/blog" className="hover:text-white transition-colors">Blog</a></li>
                )}
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'recursos') && (
                  <li><a href="/recursos" className="hover:text-white transition-colors">Recursos</a></li>
                )}
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'portal-cliente') && (
                  <li><a href="/portal-cliente" className="hover:text-white transition-colors">Portal de Clientes</a></li>
                )}
              </ul>
            </div>

            {/* Column 3 */}
            <div>
              <h4 className="text-xl font-semibold mb-4">Contacto</h4>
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
