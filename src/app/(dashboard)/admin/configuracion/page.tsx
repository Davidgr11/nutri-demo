'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function ConfigurationPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-heading font-bold">Configuración</h1>
        <p className="text-gray-600 mt-1">Ajustes del sitio y preferencias</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuración del Sitio</CardTitle>
        </CardHeader>
        <CardContent className="p-12 text-center">
          <Settings className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 mb-2">Próximamente</p>
          <p className="text-sm text-gray-400">
            Personaliza títulos, meta tags, Google Analytics, y más
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
