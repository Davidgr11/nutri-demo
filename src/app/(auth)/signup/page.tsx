import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Registro Deshabilitado',
  description: 'El registro público está deshabilitado por seguridad',
};

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pastel-pink via-pastel-lavender to-pastel-peach p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100">
            <ShieldAlert className="h-8 w-8 text-yellow-600" />
          </div>
          <CardTitle className="text-3xl font-heading">Registro Deshabilitado</CardTitle>
          <CardDescription>El registro público no está disponible por razones de seguridad</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 text-sm text-gray-600">
            <p>
              Este es un sistema profesional para nutriólogas. Las cuentas deben ser creadas
              exclusivamente por el administrador del sistema.
            </p>

            <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">¿Eres nutrióloga y quieres una cuenta?</h3>
              <p className="text-blue-800 text-sm">
                Contacta al equipo de Devri para solicitar tu cuenta profesional.
              </p>
              <div className="mt-3">
                <a
                  href="mailto:info@devri.com.mx"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  Contactar a Devri →
                </a>
              </div>
            </div>

            <div className="rounded-lg bg-green-50 p-4 border border-green-200">
              <h3 className="font-semibold text-green-900 mb-2">¿Ya tienes una cuenta?</h3>
              <p className="text-green-800 text-sm mb-3">
                Inicia sesión para acceder a tu panel de administración.
              </p>
              <Link href="/login">
                <Button variant="outline" size="sm" className="w-full">
                  Ir al Login
                </Button>
              </Link>
            </div>
          </div>

          <div className="pt-4 border-t">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
