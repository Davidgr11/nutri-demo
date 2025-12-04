import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { AboutSection } from '@/components/landing/AboutSection';
import { Services } from '@/components/landing/Services';
import { TestimonialsCarousel } from '@/components/landing/TestimonialsCarousel';
import { createClient } from '@/lib/supabase/server';
import {
  getPublicProfile,
  getActiveServices,
  getActiveTestimonials,
  getActiveFAQs,
  getSiteConfig,
  getPublishedBlogPosts,
} from '@/lib/supabase/queries';
import { isFeatureAvailable, type PlanType } from '@/lib/utils/plan-access';
import { Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import type { SocialLinks } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nutrióloga Ana García', // Reemplaza [NOMBRE] con el nombre de la nutrióloga
  description: 'Consultas nutricionales personalizadas para transformar tu salud y bienestar',
};

// Configuración dinámica para actualización en tiempo real
// Los datos se obtienen en cada request sin caché
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createClient();

  // Por ahora usar un tenant_id de demo o obtenerlo de alguna forma
  // En producción, esto vendría de un subdominio o configuración
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  // Cargar solo datos críticos primero (perfil y servicios)
  const [profile, services] = await Promise.all([
    getPublicProfile(supabase, tenantId),
    getActiveServices(supabase, tenantId),
  ]);

  // Cargar datos secundarios después (más rápido)
  const [testimonials, faqs] = await Promise.all([
    getActiveTestimonials(supabase, tenantId),
    getActiveFAQs(supabase, tenantId),
  ]);

  return (
    <main className="min-h-screen">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Hero Section */}
      <Hero
        profileImage={profile?.profile_image_url}
        fullName={profile?.full_name}
        quote={profile?.quote}
        professionalLicense={profile?.professional_license}
        stat1Label={profile?.stat_1_label}
        stat1Value={profile?.stat_1_value}
        stat2Label={profile?.stat_2_label}
        stat2Value={profile?.stat_2_value}
        stat3Label={profile?.stat_3_label}
        stat3Value={profile?.stat_3_value}
      />

      {/* Services Section */}
      <Services services={services} profile={profile} />

      {/* About Me Section */}
      <AboutSection profile={profile} />

      {/* Testimonials Section */}
      {testimonials.length > 0 && (
        <section id="testimonios" className="section-spacing bg-gradient-to-br from-pastel-pink/40 to-pastel-peach/40">
          <div className="container-main">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
                Lo Que Dicen Mis Clientes
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Historias reales de transformación
              </p>
            </div>

            <TestimonialsCarousel testimonials={testimonials} />
          </div>
        </section>
      )}

      {/* FAQs Section */}
      {faqs.length > 0 && (
        <section className="section-spacing bg-gradient-to-br from-pastel-peach/40 to-pastel-sky/40">
          <div className="container-main">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
                Preguntas Frecuentes
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Resuelve tus dudas sobre mis servicios
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              {faqs.map((faq, index) => (
                <details
                  key={faq.id}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-lg transition-all border border-gray-100 overflow-hidden"
                >
                  <summary className="flex items-center gap-4 p-6 cursor-pointer list-none">
                    <div className="flex-shrink-0 w-8 h-8 bg-accent-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>
                    <h3 className="flex-1 text-lg font-heading font-bold text-gray-900 group-hover:text-accent-primary transition-colors">
                      {faq.question}
                    </h3>
                    <svg
                      className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-6 pb-6 pl-[4.5rem]">
                    <p className="text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer with CTA */}
      <footer id="contacto" className="bg-gradient-to-br from-accent-primary to-accent-secondary text-white py-16">
        <div className="container-main">
          {/* CTA Section */}
          <div className="text-center mb-16">
            <h3 className="text-2xl md:text-3xl font-heading font-bold mb-6">
              ¿List@ para transformar tu salud?
            </h3>
            {profile?.whatsapp_number ? (
              <a
                href={`https://wa.me/${profile.whatsapp_number}?text=Hola,%20vi%20tu%20página%20web%20y%20me%20gustar%C3%ADa%20saber%20m%C3%A1s%20sobre%20...`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
              >
                WhatsApp
              </a>
            ) : profile?.agenda_url ? (
              <a
                href={profile.agenda_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
              >
                WhatsApp
              </a>
            ) : (
              <button className="bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl">
                WhatsApp
              </button>
            )}
          </div>

          {/* Footer Content */}
          <div className="grid md:grid-cols-3 gap-8 mb-8 pt-8 border-t border-white/20">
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
              <h4 className="text-xl font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><a href="/" className="hover:text-white transition-colors">Inicio</a></li>
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'calculadoras') && (
                  <li><a href="/calculadoras" className="hover:text-white transition-colors">Calculadoras</a></li>
                )}
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'blog') && (
                  <li><a href="/blog" className="hover:text-white transition-colors">Blog</a></li>
                )}
                {isFeatureAvailable(profile?.plan as PlanType || 'profesional', 'promociones') && (
                  <li><a href="/promociones" className="hover:text-white transition-colors">Promociones</a></li>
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
