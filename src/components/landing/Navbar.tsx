'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isFeatureAvailable, type PlanType, type FeatureName } from '@/lib/utils/plan-access';

interface NavbarProps {
  nutritionistName?: string;
  plan?: PlanType;
}

export function Navbar({ nutritionistName = 'Mi Nutrióloga', plan = 'profesional' }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const allNavLinks = [
    { name: 'Inicio', href: '/', isAnchor: false, showIcon: false },
    { name: 'Calculadoras Interactivas', href: '/calculadoras', isAnchor: false, showIcon: false, feature: 'calculadoras' as FeatureName },
    { name: 'Blog', href: '/blog', isAnchor: false, showIcon: false, feature: 'blog' as FeatureName },
    { name: 'Promociones', href: '/promociones', isAnchor: false, showIcon: false, feature: 'promociones' as FeatureName },
    { name: 'Recursos', href: '/recursos', isAnchor: false, showIcon: false, feature: 'recursos' as FeatureName },
    { name: 'Portal de Clientes', href: '/portal-cliente', isAnchor: false, showIcon: true, feature: 'portal-cliente' as FeatureName },
  ];

  // Filter links based on plan
  const navLinks = allNavLinks.filter(link => {
    if (!link.feature) return true; // Always show links without feature requirement
    return isFeatureAvailable(plan, link.feature);
  });

  const scrollToSection = (href: string) => {
    setIsOpen(false);
    const element = document.querySelector(href);
    if (element) {
      const offset = 80; // altura del navbar
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Navbar */}
      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-white/95 backdrop-blur-sm shadow-md'
            : 'bg-white/80 backdrop-blur-sm'
        )}
      >
        <div className="container-main">
          <div className="flex items-center justify-between h-20">
            {/* Logo/Name */}
            <Link
              href="/"
              className="text-xl md:text-2xl font-heading font-bold text-accent-primary hover:text-accent-primary/80 transition-colors"
            >
              {nutritionistName}
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) =>
                link.isAnchor ? (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.href);
                    }}
                    className="text-gray-700 hover:text-accent-primary font-medium transition-colors relative group"
                  >
                    {link.name}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-accent-primary transition-all group-hover:w-full" />
                  </a>
                ) : (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                      'font-medium transition-colors relative group',
                      isActive(link.href)
                        ? 'text-accent-primary'
                        : 'text-gray-700 hover:text-accent-primary'
                    )}
                    title={link.showIcon ? link.name : undefined}
                  >
                    {link.showIcon ? (
                      <User className="h-5 w-5" />
                    ) : (
                      link.name
                    )}
                    <span
                      className={cn(
                        'absolute bottom-0 left-0 h-0.5 bg-accent-primary transition-all',
                        isActive(link.href) ? 'w-full' : 'w-0 group-hover:w-full'
                      )}
                    />
                  </Link>
                )
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-gray-700 hover:text-accent-primary transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Menu */}
      <div
        className={cn(
          'fixed top-20 right-0 bottom-0 w-64 bg-white shadow-xl z-40 transform transition-transform duration-300 ease-in-out lg:hidden',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex flex-col p-6 space-y-4">
          {navLinks.map((link) =>
            link.isAnchor ? (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(link.href);
                }}
                className="text-gray-700 hover:text-accent-primary font-medium py-2 transition-colors"
              >
                {link.name}
              </a>
            ) : (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'font-medium py-2 transition-colors flex items-center gap-2',
                  isActive(link.href)
                    ? 'text-accent-primary'
                    : 'text-gray-700 hover:text-accent-primary'
                )}
              >
                {link.showIcon && <User className="h-5 w-5" />}
                {link.name}
              </Link>
            )
          )}
        </div>
      </div>

      {/* Spacer for fixed navbar */}
      <div className="h-20" />
    </>
  );
}
