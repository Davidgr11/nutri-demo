'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldX, Home, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function UnauthorizedPage() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const getMessage = () => {
    switch (reason) {
      case 'wrong_tenant':
        return {
          title: 'Acceso Denegado',
          description: 'No tienes permiso para acceder a este panel de administración',
          details: 'Intentaste acceder al panel de administración de otra nutrióloga. Solo puedes acceder al panel de TU sitio web.',
        };
      default:
        return {
          title: 'Acceso No Autorizado',
          description: 'No tienes los permisos necesarios para ver esta página',
          details: 'Si crees que esto es un error, contacta al administrador del sistema.',
        };
    }
  };

  const message = getMessage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pastel-pink via-pastel-lavender to-pastel-peach p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <ShieldX className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-3xl font-heading">{message.title}</CardTitle>
          <p className="text-sm text-gray-600">{message.description}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Detalles del error */}
          <div className="rounded-lg bg-red-50 p-4 border border-red-200">
            <h3 className="font-semibold text-red-900 mb-2">¿Por qué veo esto?</h3>
            <p className="text-red-800 text-sm">{message.details}</p>
          </div>

          {/* Información adicional para wrong_tenant */}
          {reason === 'wrong_tenant' && (
            <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">¿Cómo accedo a mi panel?</h3>
              <p className="text-blue-800 text-sm mb-2">
                Cada nutrióloga tiene su propio sitio web único. Debes acceder al panel desde TU sitio.
              </p>
              <p className="text-blue-800 text-sm font-medium">
                Ejemplo: Si tu sitio es <code className="bg-blue-100 px-1 rounded">maria.vercel.app</code>,
                debes ir a <code className="bg-blue-100 px-1 rounded">maria.vercel.app/admin</code>
              </p>
            </div>
          )}

          {/* Acciones */}
          <div className="space-y-3">
            <Link href="/" className="block">
              <Button variant="outline" size="lg" className="w-full" rounded="full">
                <Home className="h-4 w-4 mr-2" />
                Ir a la Página Principal
              </Button>
            </Link>

            <Button
              variant="destructive"
              size="lg"
              className="w-full"
              rounded="full"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>

          {/* Ayuda */}
          <div className="pt-4 border-t text-center">
            <p className="text-sm text-gray-600 mb-2">¿Necesitas ayuda?</p>
            <a
              href="https://devri.com.mx/contacto"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent-primary hover:underline text-sm font-medium"
            >
              Contactar soporte
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
