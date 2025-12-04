'use client';

import { useState } from 'react';
import { Lightbulb, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface HelpContent {
  title: string;
  description: string;
}

const helpContent: Record<string, HelpContent> = {
  hero: {
    title: 'Tu Vitrina Digital',
    description:
      'Esta es tu presentación principal. Un hero atractivo aumenta conversiones en 40%. Aquí tus clientes conocen quién eres y qué ofreces.',
  },
  services: {
    title: 'Tus Servicios',
    description:
      'Muestra tus paquetes con precios claros. Los clientes pueden agendar o comprar directamente desde aquí. Todo lo administras desde tu panel.',
  },
  calculators: {
    title: 'Calculadoras Interactivas',
    description:
      'Estas herramientas generan engagement y capturan leads. Ninguna de tus competidoras tiene esto. Diferénciate con tecnología.',
  },
  resources: {
    title: 'Recursos Monetizables',
    description:
      'Vende recetarios, ebooks o cursos. Genera ingresos pasivos mientras duermes. Tú administras qué mostrar y a qué precio.',
  },
  testimonials: {
    title: 'Prueba Social',
    description:
      'Los testimonios aumentan la confianza de nuevos clientes. Un testimonio bien colocado puede aumentar conversiones hasta 34%.',
  },
  admin: {
    title: 'Tu Panel de Control',
    description:
      'Desde aquí gestionas todo tu negocio: servicios, clientes, ventas, contenido. Diseñado para ser simple pero poderoso.',
  },
};

interface HelpWidgetProps {
  section?: string;
}

export function HelpWidget({ section = 'hero' }: HelpWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const content = helpContent[section];

  if (!content) return null;

  return (
    <>
      <Button
        size="icon"
        className="fixed bottom-24 right-6 z-40 rounded-full shadow-lg bg-yellow-500 hover:bg-yellow-600 text-white"
        onClick={() => setIsOpen(true)}
      >
        <Lightbulb className="h-5 w-5" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Card className="max-w-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-6 w-6 text-yellow-500" />
                    <h3 className="text-xl font-heading font-bold">{content.title}</h3>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => setIsOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-gray-700">{content.description}</p>

                <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <strong>💡 Tip:</strong> Este sitio fue creado especialmente para ti por Devri
                    Solutions. Si necesitas personalizar algo, contáctanos.
                  </p>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
