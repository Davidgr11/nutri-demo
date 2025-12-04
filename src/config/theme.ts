/**
 * Sistema de diseño - Configuración de tema
 * Diseño girly-profesional con paleta pastel
 */

export const theme = {
  colors: {
    // Backgrounds
    primary: '#FFFFFF',
    secondary: '#FFF5F5',
    tertiary: '#F9FAFB',

    // Acentos (fácilmente cambiables por cliente)
    accent: {
      primary: '#E8B4A8', // Terracota suave
      secondary: '#F5E6D3', // Beige
      tertiary: '#D4A574', // Dorado
    },

    // Pasteles para secciones
    pastel: {
      pink: '#FFE5E5',
      lavender: '#E6E6FA',
      peach: '#FFE5CC',
      mint: '#E8F5E9',
      sky: '#E3F2FD',
    },

    // Textos
    text: {
      primary: '#1F2937',
      secondary: '#6B7280',
      muted: '#9CA3AF',
      light: '#D1D5DB',
    },

    // Estados
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    info: '#3B82F6',
  },

  fonts: {
    heading: 'var(--font-cormorant)',
    body: 'var(--font-inter)',
  },

  spacing: {
    section: '5rem', // Espacio entre secciones
    container: '1280px', // Max width del contenedor
  },

  borderRadius: {
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    full: '9999px',
  },

  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  },

  transitions: {
    fast: '150ms ease-in-out',
    normal: '300ms ease-in-out',
    slow: '500ms ease-in-out',
  },
};

/**
 * Función helper para generar CSS variables
 * Útil cuando un cliente quiere personalizar colores
 */
export function generateCSSVariables(customColors?: Partial<typeof theme.colors>) {
  const colors = { ...theme.colors, ...customColors };

  return {
    '--color-bg-primary': colors.primary,
    '--color-bg-secondary': colors.secondary,
    '--color-accent-primary': colors.accent.primary,
    '--color-accent-secondary': colors.accent.secondary,
    '--color-accent-tertiary': colors.accent.tertiary,
    // ... más variables según necesidad
  };
}

export default theme;
