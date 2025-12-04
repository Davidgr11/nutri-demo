import { Navbar } from '@/components/landing/Navbar';
import { BMICalculator } from '@/components/landing/Calculators/BMICalculator';
import { CaloriesCalculator } from '@/components/landing/Calculators/CaloriesCalculator';
import { WaterCalculator } from '@/components/landing/Calculators/WaterCalculator';
import { createClient } from '@/lib/supabase/server';
import { getPublicProfile } from '@/lib/supabase/queries';
import type { Metadata } from 'next';
import { Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import type { SocialLinks } from '@/types';

export const metadata: Metadata = {
  title: 'Calculadoras Interactivas | Herramientas de Salud',
  description: 'Calculadoras gratuitas de IMC, calorías y agua para tu salud y bienestar.',
};

// Configuración dinámica para actualización en tiempo real
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CalculadorasPage() {
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';
  const profile = await getPublicProfile(supabase, tenantId);

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-lavender/40 to-pastel-mint/40">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Page Header */}
      <section className="section-spacing pt-32">
        <div className="container-main">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-6">
              Calculadoras Interactivas
            </h1>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Herramientas gratuitas para conocer mejor tu salud y bienestar
            </p>
          </div>

          {/* Calculators Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <BMICalculator />
            <CaloriesCalculator />
            <WaterCalculator />
          </div>

          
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
                      <a href={(profile.social_links as SocialLinks).instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Instagram">
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).facebook && (
                      <a href={(profile.social_links as SocialLinks).facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Facebook">
                        <Facebook className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).linkedin && (
                      <a href={(profile.social_links as SocialLinks).linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="LinkedIn">
                        <Linkedin className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).twitter && (
                      <a href={(profile.social_links as SocialLinks).twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="Twitter">
                        <Twitter className="h-5 w-5" />
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).tiktok && (
                      <a href={(profile.social_links as SocialLinks).tiktok} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="TikTok">
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                        </svg>
                      </a>
                    )}
                    {(profile.social_links as SocialLinks).youtube && (
                      <a href={(profile.social_links as SocialLinks).youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all hover:scale-110" aria-label="YouTube">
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
                <li><a href="/blog" className="hover:text-white transition-colors">Blog</a></li>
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
              <a href="https://devrisolutions.com" className="text-white hover:underline font-semibold">
                Devri Solutions
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
