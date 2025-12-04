import { Sidebar } from '@/components/dashboard/Sidebar';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Toaster } from 'sonner';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Nutriólogos',
  description: 'Panel de administración para nutriólogos profesionales',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // ⚠️ SECURITY: Validar que el usuario pertenece a este tenant
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single();

  const siteTenantId = process.env.CLIENT_TENANT_ID;

  // Si el tenant_id del usuario no coincide con el del sitio, denegar acceso
  if (!profile || profile.tenant_id !== siteTenantId) {
    redirect('/unauthorized?reason=wrong_tenant');
  }

  return (
    <>
      <Toaster position="top-right" richColors />
      <div className="min-h-screen bg-gray-50">
        <Sidebar />

        {/* Main content */}
        <div className="lg:pl-64">
          {/* Mobile header */}
          <div className="sticky top-0 z-10 flex items-center justify-center h-16 px-6 bg-white border-b lg:hidden">
            <h1 className="text-lg font-heading font-bold">Mi Panel</h1>
          </div>

          {/* Page content */}
          <main className="py-8 px-6">{children}</main>
        </div>
      </div>
    </>
  );
}
