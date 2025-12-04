'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { LoadingScreen } from '@/components/ui/loading';
import { formatPriceMXN } from '@/lib/utils';
import { Eye, ShoppingCart, FileText, Music, Video, Image, ArrowLeft } from 'lucide-react';
import type { Resource } from '@/types';

export default function ResourceCheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const resourceId = params.id as string;

  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'register' | 'download' | 'payment'>('register');

  // Form data
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [clientId, setClientId] = useState<string | null>(null);

  useEffect(() => {
    loadResource();
  }, [resourceId]);

  const loadResource = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .eq('id', resourceId)
        .eq('is_active', true)
        .single();

      if (error) throw error;
      setResource(data);
    } catch (error) {
      console.error('Error loading resource:', error);
      alert('Recurso no encontrado');
      router.push('/recursos');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!customerName || !customerEmail || !customerPhone) {
      alert('Por favor completa todos los campos');
      return;
    }

    setProcessing(true);
    try {
      const supabase = createClient();

      // Obtener el tenant_id real
      const { data: resourceData } = await supabase
        .from('resources')
        .select('tenant_id')
        .eq('id', resourceId)
        .single();

      const tenantId = resourceData?.tenant_id;

      if (!tenantId) {
        throw new Error('No se pudo obtener el tenant_id');
      }

      // Crear o actualizar cliente
      const { data: client, error } = await supabase
        .from('clients')
        .upsert(
          {
            tenant_id: tenantId,
            email: customerEmail,
            name: customerName,
            phone: customerPhone,
            source: 'recurso',
          },
          {
            onConflict: 'tenant_id,email',
          }
        )
        .select()
        .single();

      if (error) throw error;

      setClientId(client.id);

      // Si el recurso es gratis, ir a descarga
      if (resource?.price === 0) {
        // Registrar la "compra" gratis
        await supabase.from('purchases').insert({
          tenant_id: tenantId,
          client_id: client.id,
          item_type: 'resource',
          item_id: resource.id,
          item_name: resource.title,
          amount: 0,
          status: 'completed',
          resource_url: resource.resource_url, // Guardar URL del recurso
          metadata: {
            customer_email: customerEmail,
            customer_name: customerName,
            customer_phone: customerPhone,
          },
        });

        setStep('download');
      } else {
        // Si tiene precio, ir a pago
        setStep('payment');
      }
    } catch (error) {
      console.error('Error registering:', error);
      alert('Error al registrar, intenta de nuevo');
    } finally {
      setProcessing(false);
    }
  };

  const handlePayment = async () => {
    if (!resource || !clientId) return;

    setProcessing(true);
    try {
      const tenantId = resource.tenant_id;

      const response = await fetch('/api/stripe/create-checkout-resource', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: resource.id,
          resourceName: resource.title,
          price: Math.round(resource.price * 100), // Convertir pesos a centavos
          customerName,
          customerEmail,
          customerPhone,
          tenantId,
          resourceUrl: resource.resource_url, // Guardar URL del recurso
        }),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Error al crear sesión de pago');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al procesar el pago, intenta de nuevo');
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!resource) return;

    // Incrementar contador de descargas
    const supabase = createClient();
    await supabase.rpc('increment_resource_downloads', {
      resource_id: resource.id,
    });

    // Redirigir al recurso (funciona mejor en móviles que window.open)
    window.location.href = resource.resource_url;
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'audio':
        return <Music className="h-12 w-12" />;
      case 'video':
        return <Video className="h-12 w-12" />;
      case 'imagen':
        return <Image className="h-12 w-12" />;
      default:
        return <FileText className="h-12 w-12" />;
    }
  };

  if (loading) {
    return <LoadingScreen message="Cargando recurso..." />;
  }

  if (!resource) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pastel-pink via-pastel-lavender to-pastel-peach py-12 px-4">
      <div className="container max-w-4xl mx-auto">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.push('/recursos')}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Volver a Recursos
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-heading font-bold text-gray-900 mb-2">
            {step === 'register' && 'Obtén tu Recurso'}
            {step === 'payment' && 'Completa tu Pago'}
            {step === 'download' && '¡Listo para Ver!'}
          </h1>
          <p className="text-gray-600">
            {step === 'register' && 'Regístrate para continuar'}
            {step === 'payment' && 'Procede al pago para acceder al recurso'}
            {step === 'download' && 'Tu recurso está listo'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Resource Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen del Recurso</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Thumbnail */}
              {resource.thumbnail_url ? (
                <img
                  src={resource.thumbnail_url}
                  alt={resource.title}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              ) : (
                <div className="w-full h-48 bg-gradient-to-br from-accent-primary/10 to-accent-secondary/10 rounded-lg mb-4 flex items-center justify-center">
                  <div className="text-accent-primary">
                    {getResourceIcon(resource.resource_type || 'archivo')}
                  </div>
                </div>
              )}

              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3">
                {resource.title}
              </h2>

              <p className="text-gray-600 text-sm mb-4">{resource.description}</p>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <span className="text-sm text-gray-500 capitalize">
                  {resource.resource_type || 'archivo'}
                </span>
                <span className="text-3xl font-bold text-accent-primary">
                  {resource.price === 0 ? (
                    <span className="text-green-600">GRATIS</span>
                  ) : (
                    formatPriceMXN(resource.price)
                  )}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Action Card */}
          <Card>
            {step === 'register' && (
              <>
                <CardHeader>
                  <CardTitle>Información de Contacto</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Nombre completo *</Label>
                      <Input
                        id="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ej: María García"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Correo electrónico *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="tu@email.com"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">WhatsApp *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="55 1234 5678"
                      />
                    </div>

                    <Button
                      onClick={handleRegister}
                      disabled={processing}
                      className="w-full"
                      rounded="full"
                    >
                      {processing ? 'Procesando...' : 'Continuar'}
                    </Button>

                    <p className="text-xs text-gray-500 text-center">
                      Al continuar, recibirás el recurso en tu correo electrónico
                    </p>
                  </div>
                </CardContent>
              </>
            )}

            {step === 'payment' && (
              <>
                <CardHeader>
                  <CardTitle>Proceder al Pago</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-blue-800 mb-2">✓ Registro completado</p>
                      <p className="text-xs text-blue-600">{customerEmail}</p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        Serás redirigido a Stripe para completar el pago de forma segura.
                      </p>
                      <p className="text-sm text-gray-600">
                        Después del pago, podrás descargar tu recurso inmediatamente.
                      </p>
                    </div>

                    <Button
                      onClick={handlePayment}
                      disabled={processing}
                      className="w-full"
                      rounded="full"
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {processing ? 'Redirigiendo...' : `Pagar ${formatPriceMXN(resource.price)}`}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => setStep('register')}
                      disabled={processing}
                      className="w-full"
                      rounded="full"
                    >
                      Volver
                    </Button>
                  </div>
                </CardContent>
              </>
            )}

            {step === 'download' && (
              <>
                <CardHeader>
                  <CardTitle>¡Recurso Disponible!</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-green-50 p-6 rounded-lg text-center">
                      <div className="text-green-600 mb-3">
                        <Eye className="h-16 w-16 mx-auto" />
                      </div>
                      <p className="text-green-800 font-semibold mb-2">
                        ¡Registro exitoso!
                      </p>
                      <p className="text-sm text-green-600">
                        Haz clic en el botón de abajo para ver tu recurso
                      </p>
                    </div>

                    <Button onClick={handleDownload} className="w-full" rounded="full">
                      <Eye className="h-4 w-4 mr-2" />
                      Ver Recurso
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => router.push('/recursos')}
                      className="w-full"
                      rounded="full"
                    >
                      Ver Más Recursos
                    </Button>

                    <p className="text-xs text-gray-500 text-center">
                      También enviamos el enlace de descarga a tu correo: {customerEmail}
                    </p>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
