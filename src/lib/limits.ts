/**
 * Sistema de limitaciones por plan
 * Verifica límites de uso según el plan de la nutrióloga
 */

import type { Plan } from '@/types';

export interface PlanLimits {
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
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  esencial: {
    maxImageSizeMB: 2,
    maxImagesPerMonth: 20,
    maxStorageMB: 50,
    maxEmailsPerMonth: 0,
    maxServices: 10,
    maxResources: 5,
    hasAdminPanel: false,
    hasStripe: false,
    hasEmailMarketing: false,
    hasBlog: false,
  },
  profesional: {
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
  premium: {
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
};

/**
 * Obtiene los límites de un plan
 */
export function getPlanLimits(plan: Plan): PlanLimits {
  return PLAN_LIMITS[plan];
}

/**
 * Verifica si el plan tiene acceso a una funcionalidad
 */
export function hasFeature(plan: Plan, feature: keyof PlanLimits): boolean {
  const limits = PLAN_LIMITS[plan];
  const value = limits[feature];

  if (typeof value === 'boolean') {
    return value;
  }

  // Si es un número, cualquier valor mayor a 0 significa que tiene la feature
  return typeof value === 'number' && value !== 0;
}

/**
 * Verifica si un usuario ha alcanzado un límite numérico
 */
export function checkLimit(
  plan: Plan,
  resource: keyof PlanLimits,
  currentUsage: number
): {
  allowed: boolean;
  limit: number | boolean;
  remaining?: number;
} {
  const limits = PLAN_LIMITS[plan];
  const limit = limits[resource];

  if (typeof limit === 'boolean') {
    return { allowed: limit, limit };
  }

  if (typeof limit === 'number') {
    // -1 significa ilimitado
    if (limit === -1) {
      return { allowed: true, limit: -1 };
    }

    const remaining = Math.max(0, limit - currentUsage);
    return {
      allowed: currentUsage < limit,
      limit,
      remaining,
    };
  }

  return { allowed: false, limit: 0 };
}

/**
 * Valida el tamaño de una imagen según el plan
 */
export function validateImageSize(plan: Plan, fileSizeBytes: number): boolean {
  const limits = getPlanLimits(plan);
  const maxSizeBytes = limits.maxImageSizeMB * 1024 * 1024;
  return fileSizeBytes <= maxSizeBytes;
}

/**
 * Obtiene el mensaje de error cuando se alcanza un límite
 */
export function getLimitErrorMessage(plan: Plan, resource: keyof PlanLimits): string {
  const limits = PLAN_LIMITS[plan];
  const limit = limits[resource];

  if (typeof limit === 'boolean' && !limit) {
    return `Esta funcionalidad no está disponible en tu plan ${plan}. Actualiza a un plan superior.`;
  }

  if (typeof limit === 'number' && limit !== -1) {
    return `Has alcanzado el límite de ${limit} para ${resource} en tu plan ${plan}. Actualiza tu plan para aumentar este límite.`;
  }

  return 'Has alcanzado el límite de tu plan actual.';
}

/**
 * Sugiere el próximo plan cuando se alcanza un límite
 */
export function suggestUpgrade(currentPlan: Plan): Plan | null {
  if (currentPlan === 'esencial') return 'profesional';
  if (currentPlan === 'profesional') return 'premium';
  return null; // Ya está en el plan más alto
}

/**
 * Calcula el uso porcentual de un límite
 */
export function getUsagePercentage(plan: Plan, resource: keyof PlanLimits, currentUsage: number): number {
  const limits = PLAN_LIMITS[plan];
  const limit = limits[resource];

  if (typeof limit === 'number' && limit > 0) {
    return Math.min(100, (currentUsage / limit) * 100);
  }

  return 0;
}

/**
 * Determina si se debe mostrar una advertencia de límite
 * (cuando el uso está al 80% o más)
 */
export function shouldShowLimitWarning(
  plan: Plan,
  resource: keyof PlanLimits,
  currentUsage: number
): boolean {
  const percentage = getUsagePercentage(plan, resource, currentUsage);
  return percentage >= 80;
}

/**
 * Formatea el límite para mostrar al usuario
 */
export function formatLimit(limit: number | boolean): string {
  if (typeof limit === 'boolean') {
    return limit ? 'Incluido' : 'No disponible';
  }

  if (limit === -1) {
    return 'Ilimitado';
  }

  return limit.toString();
}

export default {
  PLAN_LIMITS,
  getPlanLimits,
  hasFeature,
  checkLimit,
  validateImageSize,
  getLimitErrorMessage,
  suggestUpgrade,
  getUsagePercentage,
  shouldShowLimitWarning,
  formatLimit,
};
