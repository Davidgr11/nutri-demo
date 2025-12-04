/**
 * Configuración general del sitio
 */

export const siteConfig = {
  name: 'Devri Nutriólogos',
  description: 'Plataforma profesional para nutriólogos',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',

  // Devri Solutions info
  company: {
    name: 'Devri Solutions',
    email: 'contacto@devrisolutions.com',
    phone: '+52 55 1234 5678',
    address: 'Ciudad de México, México',
  },

  // Social links (ejemplo)
  social: {
    instagram: 'https://instagram.com/devrisolutions',
    facebook: 'https://facebook.com/devrisolutions',
    linkedin: 'https://linkedin.com/company/devrisolutions',
  },

  // Default meta tags
  defaultMeta: {
    title: 'Nutrición Profesional | Tu Nutrióloga de Confianza',
    description: 'Consultas de nutrición personalizadas online. Transforma tu salud con acompañamiento profesional.',
    image: '/og-image.jpg',
  },

  // Navigation (para el sitio público)
  navigation: [
    { name: 'Inicio', href: '/' },
    { name: 'Sobre Mí', href: '#sobre-mi' },
    { name: 'Servicios', href: '#servicios' },
    { name: 'Calculadoras', href: '#calculadoras' },
    { name: 'Recursos', href: '#recursos' },
    { name: 'Blog', href: '#blog' },
    { name: 'Contacto', href: '#contacto' },
  ],

  // Admin panel navigation
  adminNavigation: [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: 'LayoutDashboard',
    },
    {
      name: 'Sobre Mí',
      href: '/admin/sobre-mi',
      icon: 'User',
    },
    {
      name: 'Servicios',
      href: '/admin/servicios',
      icon: 'Package',
    },
    {
      name: 'Recursos',
      href: '/admin/recursos',
      icon: 'FileText',
    },
    {
      name: 'Testimonios',
      href: '/admin/testimonios',
      icon: 'MessageSquare',
    },
    {
      name: 'Promociones',
      href: '/admin/promociones',
      icon: 'Tag',
    },
    {
      name: 'Clientes',
      href: '/admin/clientes',
      icon: 'Users',
    },
    {
      name: 'Email Marketing',
      href: '/admin/email-marketing',
      icon: 'Mail',
      requiresPlan: 'profesional',
    },
    {
      name: 'Configuración',
      href: '/admin/configuracion',
      icon: 'Settings',
    },
  ],
};

export default siteConfig;
