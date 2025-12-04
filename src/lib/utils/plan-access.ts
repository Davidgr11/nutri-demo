// Plan-based access control utilities

export type PlanType = 'esencial' | 'profesional' | 'premium';

export type FeatureName =
  | 'sobre-mi'
  | 'servicios'
  | 'testimonios'
  | 'preguntas-frecuentes'
  | 'calculadoras'
  | 'portal-cliente'
  | 'blog'
  | 'recursos'
  | 'clientes'
  | 'promociones'
  | 'email-marketing';

// Define which features are available for each plan
const PLAN_FEATURES: Record<PlanType, FeatureName[]> = {
  esencial: [
    'sobre-mi',
    'servicios',
    'testimonios',
    'preguntas-frecuentes',
  ],
  profesional: [
    'sobre-mi',
    'servicios',
    'testimonios',
    'preguntas-frecuentes',
    'calculadoras',
    'portal-cliente',
    'blog',
    'recursos',
    'clientes',
    'promociones',
  ],
  premium: [
    'sobre-mi',
    'servicios',
    'testimonios',
    'preguntas-frecuentes',
    'calculadoras',
    'portal-cliente',
    'blog',
    'recursos',
    'clientes',
    'promociones',
    'email-marketing',
  ],
};

/**
 * Check if a feature is available for a given plan
 */
export function isFeatureAvailable(plan: PlanType, feature: FeatureName): boolean {
  return PLAN_FEATURES[plan].includes(feature);
}

/**
 * Get all available features for a plan
 */
export function getAvailableFeatures(plan: PlanType): FeatureName[] {
  return PLAN_FEATURES[plan];
}

/**
 * Get the minimum plan required for a feature
 */
export function getMinimumPlanForFeature(feature: FeatureName): PlanType {
  if (PLAN_FEATURES.esencial.includes(feature)) return 'esencial';
  if (PLAN_FEATURES.profesional.includes(feature)) return 'profesional';
  return 'premium';
}

/**
 * Get a user-friendly plan name
 */
export function getPlanDisplayName(plan: PlanType): string {
  const names: Record<PlanType, string> = {
    esencial: 'Esencial',
    profesional: 'Profesional',
    premium: 'Premium',
  };
  return names[plan];
}
