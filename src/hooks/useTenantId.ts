/**
 * Hook para obtener el tenant_id del usuario actual
 */

'use client';

import { useUser } from './useUser';

export function useTenantId(): string | null {
  const { profile } = useUser();
  return profile?.tenant_id ?? null;
}
