import { createClient } from '@/lib/supabase/server';
import { getMyProfile } from '@/lib/supabase/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  User,
  Package,
  MessageSquare,
  BookOpen,
  FileText,
  Tag,
  Users,
  Mail,
  Sparkles,
  HelpCircle,
  CheckCircle,
  Lock,
} from 'lucide-react';
import { isFeatureAvailable, type PlanType, type FeatureName } from '@/lib/utils/plan-access';

export default async function AdminDashboard() {
  const supabase = await createClient();
  const profile = await getMyProfile(supabase);

  const sections = [
    {
      title: 'Sobre Mí',
      icon: User,
      description: 'Personaliza tu perfil profesional, bio, especialidades, certificaciones y redes sociales.',
      href: '/admin/sobre-mi',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      feature: 'sobre-mi' as FeatureName,
    },
    {
      title: 'Servicios',
      icon: Package,
      description: 'Gestiona tus servicios: consultas online, presenciales, paquetes y productos.',
      href: '/admin/servicios',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      feature: 'servicios' as FeatureName,
    },
    {
      title: 'Testimonios',
      icon: MessageSquare,
      description: 'Muestra las opiniones positivas de tus clientes satisfechos.',
      href: '/admin/testimonios',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      feature: 'testimonios' as FeatureName,
    },
    {
      title: 'Preguntas Frecuentes',
      icon: HelpCircle,
      description: 'Gestiona las preguntas frecuentes de tus clientes.',
      href: '/admin/preguntas-frecuentes',
      color: 'text-teal-600',
      bgColor: 'bg-teal-100',
      feature: 'preguntas-frecuentes' as FeatureName,
    },
    {
      title: 'Blog',
      icon: BookOpen,
      description: 'Publica artículos sobre nutrición y salud (máximo 15 posts).',
      href: '/admin/blog',
      color: 'text-pink-600',
      bgColor: 'bg-pink-100',
      feature: 'blog' as FeatureName,
    },
    {
      title: 'Recursos',
      icon: FileText,
      description: 'Vende archivos, videos, ebooks o cursos digitales (máximo 15).',
      href: '/admin/recursos',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      feature: 'recursos' as FeatureName,
    },
    {
      title: 'Clientes',
      icon: Users,
      description: 'Administra tu base de datos de clientes y sus compras.',
      href: '/admin/clientes',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      feature: 'clientes' as FeatureName,
    },
    {
      title: 'Promociones',
      icon: Tag,
      description: 'Crea ofertas especiales para atraer nuevos clientes (máximo 5).',
      href: '/admin/promociones',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      feature: 'promociones' as FeatureName,
    },
    {
      title: 'Email Marketing',
      icon: Mail,
      description: 'Envía campañas de email a todos tus clientes (requiere configurar Resend).',
      href: '/admin/email-marketing',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      feature: 'email-marketing' as FeatureName,
    },
  ];

  const faqs = [
    {
      question: '¿Cómo agrego servicios?',
      answer:
        'Ve a Servicios → Nueva Servicio → Configura el servicio y vincula tu calendario de agenda (Calendly, etc.) para recibir reservas.',
    },
    {
      question: '¿Cómo subo recursos para vender?',
      answer:
        'Ve a Recursos → Nuevo Recurso → Configura el recurso → Contáctanos para configurar tu cuenta de pagos, nosotros nos encargamos de la configuración técnica.',
    },
    {
      question: '¿Puedo enviar emails a mis clientes?',
      answer:
        'Sí, desde Email Marketing puedes crear campañas para enviar correos a todos tus clientes.',
    },
    {
      question: '¿Cuántos posts puedo publicar?',
      answer:
        'Puedes publicar hasta 15 posts en el Blog y hasta 15 Recursos. Las Promociones tienen un límite de 5.',
    },
    {
      question: '¿Cómo veo mis ventas?',
      answer:
        'Ve a Clientes para ver todas las compras realizadas por tus clientes, incluyendo servicios y recursos.',
    },
    {
      question: '¿Cómo personalizo mi sitio web?',
      answer:
        'Desde Sobre Mí puedes editar tu perfil completo. Todo se reflejará en tu página principal.',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-accent-primary to-accent-tertiary rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="h-8 w-8" />
          <h1 className="text-4xl font-heading font-bold">Administrador</h1>
        </div>
        <p className="text-lg text-white/90">
          ¡Hola {profile?.full_name || 'Nutrióloga'}! 👋 Bienvenida a tu panel de administración.
        </p>
        <p className="text-white/80 mt-2">
          Desde aquí puedes gestionar todo tu contenido, servicios, clientes y más.
        </p>
      </div>

      {/* Quick Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Guía de Navegación
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sections.map((section) => {
              const Icon = section.icon;
              const isLocked = !isFeatureAvailable(profile?.plan as PlanType || 'profesional', section.feature);

              if (isLocked) {
                return (
                  <div
                    key={section.title}
                    className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed"
                  >
                    <div className={`bg-gray-200 text-gray-400 p-3 rounded-lg flex-shrink-0`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-500">
                          {section.title}
                        </h3>
                        <Lock className="h-4 w-4 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-400">{section.description}</p>
                    </div>
                  </div>
                );
              }

              return (
                <a
                  key={section.title}
                  href={section.href}
                  className="flex items-start gap-4 p-4 rounded-lg border border-gray-200 hover:border-accent-primary hover:shadow-md transition-all group"
                >
                  <div className={`${section.bgColor} ${section.color} p-3 rounded-lg flex-shrink-0`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-accent-primary transition-colors">
                      {section.title}
                    </h3>
                    <p className="text-sm text-gray-600">{section.description}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600" />
            Dudas Comunes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <div key={index}>
                <h3 className="font-semibold text-gray-900 mb-2 flex items-start gap-2">
                  <span className="text-accent-primary flex-shrink-0">Q:</span>
                  {faq.question}
                </h3>
                <p className="text-gray-600 text-sm pl-6">{faq.answer}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Sparkles className="h-5 w-5" />
            Consejos para empezar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Completa tu perfil:</strong> Ve a Sobre Mí y llena toda tu información para que tu sitio se vea profesional.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Agrega servicios:</strong> Configura tus consultas y paquetes con precios y enlaces de agenda.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Publica contenido:</strong> El blog y las promociones ayudan a atraer nuevos clientes.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Testimonios:</strong> Agrega opiniones de clientes satisfechos para generar confianza.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>
                <strong>Configura pagos:</strong> Si quieres vender recursos o servicios online, configura Stripe (ver documentación).
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
