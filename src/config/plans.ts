/**
 * Definición de planes y sus límites
 * Solo para referencia - Los planes reales se guardan en Supabase
 */

export type Plan = 'esencial' | 'profesional' | 'premium';

export interface PlanFeatures {
  name: string;
  price: number;
  features: string[];
  limits: {
    maxImageSizeMB: number;
    maxImagesPerMonth: number;
    maxStorageMB: number;
    maxEmailsPerMonth: number;
    maxServices: number;
    maxResources: number;
    hasAdminPanel: boolean;
    hasStripe: boolean;
    hasEmailMarketing: boolean;
    hasBlog: boolean;
  };
}

export const PLANES: Record<Plan, PlanFeatures> = {
  esencial: {
    name: 'Plan Esencial',
    price: 590,
    features: [
      'Sitio web profesional personalizado',
      'Calculadoras interactivas (IMC, calorías, agua)',
      'Formulario de contacto',
      'Integración WhatsApp',
      'Hosting incluido',
      '2 cambios de contenido al mes',
      'Soporte por email',
    ],
    limits: {
      maxImageSizeMB: 2,
      maxImagesPerMonth: 20,
      maxStorageMB: 50,
      maxEmailsPerMonth: 0,
      maxServices: 10,
      maxResources: 5,
      hasAdminPanel: false, // NO tienen acceso al panel
      hasStripe: false,
      hasEmailMarketing: false,
      hasBlog: false,
    },
  },

  profesional: {
    name: 'Plan Profesional',
    price: 990,
    features: [
      'Todo lo del Plan Esencial +',
      'Panel de administración completo',
      'Sistema de pagos con Stripe',
      'Agenda de citas (Calendly/Google)',
      'Recursos descargables (PDFs/videos)',
      'Historial de compras para clientes',
      'Blog integrado',
      '5 cambios al mes',
      'Soporte prioritario por WhatsApp',
    ],
    limits: {
      maxImageSizeMB: 5,
      maxImagesPerMonth: 50,
      maxStorageMB: 200,
      maxEmailsPerMonth: 500,
      maxServices: 50,
      maxResources: 30,
      hasAdminPanel: true,
      hasStripe: true,
      hasEmailMarketing: true,
      hasBlog: true,
    },
  },

  premium: {
    name: 'Plan Premium',
    price: 1490,
    features: [
      'Todo lo del Plan Profesional +',
      'Dominio personalizado',
      'Email marketing avanzado',
      'Automatizaciones',
      'Integraciones personalizadas',
      'Cambios ilimitados',
      'Soporte 24/7',
      'Consultoría mensual',
    ],
    limits: {
      maxImageSizeMB: 10,
      maxImagesPerMonth: 100,
      maxStorageMB: 1000,
      maxEmailsPerMonth: 2000,
      maxServices: -1, // unlimited
      maxResources: -1, // unlimited
      hasAdminPanel: true,
      hasStripe: true,
      hasEmailMarketing: true,
      hasBlog: true,
    },
  },
};

/**
 * Verifica si un usuario puede acceder a una funcionalidad
 */
export function hasFeature(plan: Plan, feature: keyof PlanFeatures['limits']): boolean {
  const planLimits = PLANES[plan].limits;
  const value = planLimits[feature];

  if (typeof value === 'boolean') {
    return value;
  }

  return false;
}

/**
 * Verifica si un usuario ha alcanzado un límite
 */
export function checkLimit(
  plan: Plan,
  resource: keyof PlanFeatures['limits'],
  currentUsage: number
): { allowed: boolean; limit: number | boolean } {
  const planLimits = PLANES[plan].limits;
  const limit = planLimits[resource];

  if (typeof limit === 'number') {
    if (limit === -1) {
      // Unlimited
      return { allowed: true, limit: -1 };
    }
    return { allowed: currentUsage < limit, limit };
  }

  // Boolean features
  return { allowed: !!limit, limit };
}

/**
 * Obtiene el nombre del plan
 */
export function getPlanName(plan: Plan): string {
  return PLANES[plan].name;
}

/**
 * Obtiene el precio del plan
 */
export function getPlanPrice(plan: Plan): number {
  return PLANES[plan].price;
}

export default PLANES;
