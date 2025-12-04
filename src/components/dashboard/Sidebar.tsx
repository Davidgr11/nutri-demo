'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  User,
  Package,
  FileText,
  MessageSquare,
  BookOpen,
  Tag,
  Users,
  Mail,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Lock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { isFeatureAvailable, type PlanType, type FeatureName } from '@/lib/utils/plan-access';

interface NavigationItem {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  feature?: FeatureName;
}

const navigation: NavigationItem[] = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Sobre Mí', href: '/admin/sobre-mi', icon: User, feature: 'sobre-mi' },
  { name: 'Servicios', href: '/admin/servicios', icon: Package, feature: 'servicios' },
  { name: 'Testimonios', href: '/admin/testimonios', icon: MessageSquare, feature: 'testimonios' },
  { name: 'Preguntas Frecuentes', href: '/admin/preguntas-frecuentes', icon: HelpCircle, feature: 'preguntas-frecuentes' },
  { name: 'Blog', href: '/admin/blog', icon: BookOpen, feature: 'blog' },
  { name: 'Recursos', href: '/admin/recursos', icon: FileText, feature: 'recursos' },
  { name: 'Clientes', href: '/admin/clientes', icon: Users, feature: 'clientes' },
  { name: 'Promociones', href: '/admin/promociones', icon: Tag, feature: 'promociones' },
  { name: 'Email Marketing', href: '/admin/email-marketing', icon: Mail, feature: 'email-marketing' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userPlan, setUserPlan] = useState<PlanType>('profesional');

  useEffect(() => {
    const fetchUserPlan = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('plan')
          .eq('id', user.id)
          .single();

        if (profile?.plan) {
          setUserPlan(profile.plan as PlanType);
        }
      }
    };

    fetchUserPlan();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const NavLinks = () => (
    <>
      {navigation.map((item) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;
        const isLocked = item.feature && !isFeatureAvailable(userPlan, item.feature);

        // Locked items - not clickable
        if (isLocked) {
          return (
            <div
              key={item.name}
              className="flex items-center gap-3 px-4 py-3 rounded-lg opacity-50 cursor-not-allowed"
            >
              <Icon className="h-5 w-5 flex-shrink-0 text-gray-500" />
              <span className="text-sm font-medium text-gray-500">{item.name}</span>
              <Lock className="h-4 w-4 ml-auto text-gray-500" />
            </div>
          );
        }

        // Available items - clickable
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setMobileMenuOpen(false)}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
              isActive
                ? 'bg-accent-primary text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <Icon className="h-5 w-5 flex-shrink-0" />
            <span className="text-sm font-medium">{item.name}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden fixed top-4 left-4 z-50"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out',
          'lg:translate-x-0',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-center h-16 px-6 bg-gray-800">
          <h1 className="text-xl font-heading font-bold">Mi Panel</h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
          <NavLinks />
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-all"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-sm font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </>
  );
}
