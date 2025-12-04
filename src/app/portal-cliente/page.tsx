'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Navbar } from '@/components/landing/Navbar';
import { formatPrice, formatDate } from '@/lib/utils';
import { Search, Package, Eye, Instagram, Facebook, Linkedin, Twitter, Youtube } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Purchase, SocialLinks } from '@/types';

export default function PortalClientePage() {
  const [email, setEmail] = useState('');
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    document.title = 'Portal para Clientes';
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const supabase = createClient();

      // Obtener el primer perfil de usuario (solo hay un tenant por instalación)
      const { data } = await supabase
        .from('user_profiles')
        .select('*')
        .limit(1)
        .single();

      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSearch = async () => {
    if (!email) {
      alert('Por favor ingresa tu email');
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch('/api/clients/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setPurchases(data.purchases || []);
      } else {
        alert(data.error || 'Error al buscar historial');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al buscar historial');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (purchase: Purchase) => {
    try {
      const supabase = createClient();

      // Intentar obtener la URL del recurso desde la compra primero
      let downloadUrl = purchase.resource_url;

      // Si no está en la compra, intentar obtenerla del recurso
      if (!downloadUrl) {
        const { data: resource } = await supabase
          .from('resources')
          .select('resource_url')
          .eq('id', purchase.item_id)
          .single();

        downloadUrl = resource?.resource_url;
      }

      if (downloadUrl) {
        // Incrementar contador de descargas
        try {
          await supabase.rpc('increment_resource_downloads', {
            resource_id: purchase.item_id,
          });
        } catch {
          // Ignorar error si el recurso ya no existe
        }

        // Redirigir al recurso (funciona mejor en móviles que window.open)
        window.location.href = downloadUrl;
      } else {
        alert('No se pudo obtener el enlace de descarga. Contacta a soporte.');
      }
    } catch (error) {
      console.error('Error downloading:', error);
      alert('Error al descargar el recurso');
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'pending':
        return 'Pendiente';
      case 'failed':
        return 'Fallido';
      case 'refunded':
        return 'Reembolsado';
      default:
        return status;
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-peach/40 to-pastel-sky/40">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan} />

      {/* Page Content */}
      <section className="section-spacing pt-32">
        <div className="container max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-2">
              Portal de Clientes
            </h1>
            <p className="text-gray-600">
              Consulta tus compras y accede a tus recursos.
            </p>
          </div>

        {/* Search Box */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Ingresa tu email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={loading} rounded="full">
                <Search className="h-4 w-4 mr-2" />
                {loading ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Ingresa el email que usaste al momento de comprar
            </p>
          </CardContent>
        </Card>

        {/* Results */}
        {searched && !loading && (
          <>
            {purchases.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">No encontramos compras con ese email</p>
                  <p className="text-sm text-gray-500">
                    Verifica que hayas ingresado el email correcto
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <h2 className="text-xl font-heading font-semibold text-gray-900">
                  Tus Compras ({purchases.length})
                </h2>

                {purchases.map((purchase) => (
                  <Card key={purchase.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{purchase.item_name}</CardTitle>
                          <p className="text-sm text-gray-500 mt-1">
                            Comprado el {formatDate(purchase.purchased_at)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-accent-primary">
                            {purchase.amount === 0 ? (
                              <span className="text-green-600">GRATIS</span>
                            ) : (
                              formatPrice(purchase.amount)
                            )}
                          </p>
                          <span
                            className={`inline-block px-2 py-1 text-xs rounded-full ${
                              purchase.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {getStatusText(purchase.status)}
                          </span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 capitalize">
                          {purchase.item_type === 'resource' ? 'Recurso' : 'Servicio'}
                        </span>
                        {purchase.item_type === 'resource' && purchase.status === 'completed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            rounded="full"
                            onClick={() => handleDownload(purchase)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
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
                  <a href="/recursos" className="hover:text-white transition-colors">
                    Recursos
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
