'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { isFeatureAvailable, getPlanDisplayName, getMinimumPlanForFeature, type PlanType, type FeatureName } from '@/lib/utils/plan-access';
import { Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface PlanGuardProps {
  feature: FeatureName;
  children: React.ReactNode;
}

export function PlanGuard({ feature, children }: PlanGuardProps) {
  const [userPlan, setUserPlan] = useState<PlanType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAccess = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('plan')
        .eq('id', user.id)
        .single();

      if (profile?.plan) {
        setUserPlan(profile.plan as PlanType);
      }

      setIsLoading(false);
    };

    checkAccess();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-primary"></div>
      </div>
    );
  }

  if (!userPlan || !isFeatureAvailable(userPlan, feature)) {
    const requiredPlan = getMinimumPlanForFeature(feature);
    const requiredPlanName = getPlanDisplayName(requiredPlan);
    const currentPlanName = userPlan ? getPlanDisplayName(userPlan) : 'Ninguno';

    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          {/* Lock Icon */}
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-6">
            <Lock className="h-8 w-8 text-gray-500" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3">
            Función No Disponible
          </h2>

          {/* Message */}
          <p className="text-gray-600 mb-6">
            Esta función requiere el plan <span className="font-semibold text-accent-primary">{requiredPlanName}</span> o superior.
          </p>

          {/* Current Plan */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-1">Tu plan actual</p>
            <p className="text-lg font-semibold text-gray-900">{currentPlanName}</p>
          </div>

          {/* Contact Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-blue-800 text-center">
              💡 Contacta al desarrollador si deseas subir de plan
            </p>
          </div>

          {/* Actions */}
          <div>
            <Link
              href="/admin"
              className="flex items-center justify-center gap-2 w-full bg-accent-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-accent-primary/90 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
