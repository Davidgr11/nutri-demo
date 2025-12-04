'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingScreen } from '@/components/ui/loading';
import { CheckCircle, Eye, Home } from 'lucide-react';
import type { Purchase } from '@/types';

export default function ResourceSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('session_id');

  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [resource, setResource] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (sessionId) {
      loadPurchaseData();
    } else {
      setError(true);
      setLoading(false);
    }
  }, [sessionId]);

  const loadPurchaseData = async () => {
    try {
      const supabase = createClient();

      // Buscar la compra por session_id
      const { data: purchaseData, error: purchaseError } = await supabase
        .from('purchases')
        .select('*')
        .eq('stripe_checkout_id', sessionId)
        .eq('item_type', 'resource')
        .single();

      if (purchaseError) throw purchaseError;

      setPurchase(purchaseData);

      // Cargar datos del recurso
      const { data: resourceData } = await supabase
        .from('resources')
        .select('*')
        .eq('id', purchaseData.item_id)
        .single();

      setResource(resourceData);
    } catch (error) {
      console.error('Error loading purchase:', error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!resource) return;

    // Incrementar contador de descargas
    const supabase = createClient();
    await supabase.rpc('increment_resource_downloads', {
      resource_id: resource.id,
    });

    // Abrir URL del recurso en nueva pestaña
    window.open(resource.resource_url, '_blank');
  };

  if (loading) {
    return <LoadingScreen message="Verificando tu pago..." />;
  }

  if (error || !purchase || !resource) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pastel-pink via-pastel-lavender to-pastel-peach py-12 px-4 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-12 text-center">
            <div className="text-red-500 mb-4">
              <CheckCircle className="h-16 w-16 mx-auto" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
              Error al cargar compra
            </h2>
            <p className="text-gray-600 mb-6">
              No pudimos encontrar tu compra. Por favor contacta a soporte.
            </p>
            <Button onClick={() => router.push('/recursos')} rounded="full">
              Volver a Recursos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pastel-pink via-pastel-lavender to-pastel-peach py-12 px-4">
      <div className="container max-w-2xl mx-auto">
        {/* Success Message */}
        <Card className="mb-8">
          <CardContent className="p-8 text-center">
            <div className="text-green-600 mb-4">
              <CheckCircle className="h-20 w-20 mx-auto" />
            </div>
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2">
              ¡Pago Exitoso!
            </h1>
            <p className="text-gray-600">
              Tu recurso está listo para descargar
            </p>
          </CardContent>
        </Card>

        {/* Resource Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Tu Recurso</CardTitle>
          </CardHeader>
          <CardContent>
            {resource.thumbnail_url && (
              <img
                src={resource.thumbnail_url}
                alt={resource.title}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
            )}

            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3">
              {resource.title}
            </h2>

            <p className="text-gray-600 text-sm mb-6">{resource.description}</p>

            <Button onClick={handleDownload} className="w-full mb-3" rounded="full">
              <Eye className="h-4 w-4 mr-2" />
              Ver Ahora
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/recursos')}
              className="w-full"
              rounded="full"
            >
              Ver Más Recursos
            </Button>
          </CardContent>
        </Card>

        {/* Purchase Info */}
        <Card>
          <CardHeader>
            <CardTitle>Detalles de la Compra</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Recurso:</span>
                <span className="font-semibold">{purchase.item_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Estado:</span>
                <span className="text-green-600 font-semibold">Completado</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ID de Transacción:</span>
                <span className="font-mono text-xs">{purchase.id}</span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                📧 Hemos enviado el enlace de descarga a tu correo electrónico. Revisa tu bandeja de entrada.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Go Home */}
        <div className="text-center mt-8">
          <Button variant="ghost" onClick={() => router.push('/')}>
            <Home className="h-4 w-4 mr-2" />
            Ir al Inicio
          </Button>
        </div>
      </div>
    </div>
  );
}
