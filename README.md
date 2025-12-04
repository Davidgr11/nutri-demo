# DEVRI NUTRIÓLOGOS - Plataforma Multi-Tenant

> Plataforma web profesional para nutriólogos con arquitectura multi-tenant. Diseño girly-profesional con funcionalidades avanzadas.

## 📋 Tabla de Contenidos

- [Descripción](#descripción)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitectura Multi-Tenant](#arquitectura-multi-tenant)
- [Setup Inicial](#setup-inicial)
- [Configuración de Supabase](#configuración-de-supabase)
- [Desarrollo Local](#desarrollo-local)
- [Dar de Alta Nuevo Cliente](#dar-de-alta-nuevo-cliente)
- [Deployment](#deployment)
- [Personalización por Cliente](#personalización-por-cliente)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Features Principales](#features-principales)
- [Seguridad](#seguridad)
- [Troubleshooting](#troubleshooting)
- [Soporte](#soporte)

---

## 📖 Descripción

Esta plataforma permite a múltiples nutriólogos (tus clientes) compartir la misma infraestructura técnica mientras mantienen sus datos completamente aislados. Cada nutrióloga tiene su propio sitio web personalizado, panel de administración, base de clientes y sistema de pagos.

### ¿Qué incluye?

- ✅ Sitio web público personalizable
- ✅ Calculadoras interactivas (IMC, Calorías, Agua)
- ✅ Panel de administración completo
- ✅ Sistema de pagos con Stripe
- ✅ CRM para gestión de clientes
- ✅ Recursos descargables
- ✅ Blog integrado
- ✅ Email marketing
- ✅ Testimonios y promociones
- ✅ Sistema de limitaciones por plan

---

## 🛠 Stack Tecnológico

| Tecnología        | Uso                              |
| ----------------- | -------------------------------- |
| **Next.js 15**    | Framework principal (App Router) |
| **TypeScript**    | Lenguaje (strict mode)           |
| **Supabase**      | Base de datos PostgreSQL + Auth  |
| **Stripe**        | Procesamiento de pagos           |
| **Resend**        | Email transaccional              |
| **Tailwind CSS**  | Estilos                          |
| **Framer Motion** | Animaciones                      |
| **React Query**   | State management y caching       |
| **Zod**           | Validación de datos              |
| **Vercel**        | Hosting y deployment             |

---

## 🏗 Arquitectura Multi-Tenant

### Concepto Clave

**Múltiples nutriólogas comparten la MISMA base de datos, pero sus datos están COMPLETAMENTE aislados mediante `tenant_id`.**

```
Ejemplo:
├── María (tenant_id: uuid-1)
│   ├── 5 servicios
│   ├── 10 clientes
│   └── 3 recursos
│
└── Laura (tenant_id: uuid-2)
    ├── 3 servicios
    ├── 15 clientes
    └── 5 recursos

✅ María SOLO ve sus datos
✅ Laura SOLO ve sus datos
✅ RLS (Row Level Security) garantiza el aislamiento
```

### Cómo Funciona

1. **Cada nutrióloga** se registra en Supabase Auth
2. Se le asigna un **`tenant_id` único**
3. **Todas las tablas** tienen una columna `tenant_id`
4. **RLS policies** filtran automáticamente los datos por tenant
5. **Mismo código base**, deployment independiente por cliente

---

## 🚀 Setup Inicial

### Prerrequisitos

- Node.js 18+
- npm o yarn
- Cuenta de Supabase
- Cuenta de Stripe (para producción)
- Cuenta de Resend (para emails)

## 🎨 Personalización por Cliente

Si un cliente quiere colores/diseño diferente:

### 1. Cambiar Colores

Editar `src/config/theme.ts`:

```typescript
export const theme = {
  colors: {
    accent: {
      primary: "#TU_COLOR_AQUI",
      secondary: "#OTRO_COLOR",
      tertiary: "#MAS_COLOR",
    },
  },
};
```

### 2. Cambiar Fuentes

Editar `src/app/layout.tsx`:

```typescript
import { TuFuente } from "next/font/google";

const tuFuente = TuFuente({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-heading",
});
```

### 3. CSS Personalizado

El cliente puede agregar CSS custom desde su panel:

- Admin → Configuración → CSS Personalizado

---

## 📁 Estructura del Proyecto

```
devri-nutriologos/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Rutas de autenticación
│   │   ├── (dashboard)/admin/ # Panel de administración
│   │   ├── api/               # API Routes
│   │   ├── mi-historial/      # Historial público de clientes
│   │   └── page.tsx           # Landing page
│   │
│   ├── components/
│   │   ├── ui/                # Componentes base (shadcn)
│   │   ├── landing/           # Componentes de landing
│   │   ├── dashboard/         # Componentes del admin
│   │   └── shared/            # Componentes compartidos
│   │
│   ├── lib/
│   │   ├── supabase/          # Cliente y utilidades Supabase
│   │   ├── stripe/            # Utilidades Stripe
│   │   ├── resend/            # Cliente Resend
│   │   ├── validations/       # Schemas Zod
│   │   ├── utils.ts           # Funciones helper
│   │   └── limits.ts          # Sistema de límites por plan
│   │
│   ├── hooks/                 # Custom React hooks
│   ├── types/                 # TypeScript types
│   └── config/                # Configuración (theme, plans, site)
│
├── supabase/
│   ├── migrations/            # Schema SQL
│   └── seeds/                 # Data de ejemplo
│
├── scripts/
│   └── setup-new-client.js   # Script de automatización
│
├── public/                    # Assets estáticos
├── .env.example              # Template de variables
└── README.md                  # Este archivo
```

---

## ✨ Features Principales

### Para Nutriólogas (Admin Panel)

- 📊 Dashboard con estadísticas
- 👤 Gestión de perfil y certificaciones
- 📦 CRUD de servicios y paquetes
- 📄 CRUD de recursos descargables
- ⭐ Gestión de testimonios
- 🏷️ Promociones con fechas
- 👥 CRM de clientes
- 💰 Historial de ventas
- 📧 Email marketing (plan profesional+)
- ✍️ Blog integrado
- ⚙️ Configuración del sitio

### Para Clientes Finales (Landing Page)

- 🏠 Hero section atractiva
- 📖 Sobre Mí con certificaciones
- 💼 Catálogo de servicios
- 🧮 Calculadoras interactivas (IMC, Calorías, Agua)
- 📚 Recursos descargables
- 📝 Blog con artículos
- ⭐ Testimonios
- 📞 Formulario de contacto
- 💳 Checkout con Stripe
- 📜 Historial de compras (sin auth)

---

## 🔒 Seguridad

### Row Level Security (RLS)

Cada tabla tiene policies que:

- ✅ Solo permiten ver datos del propio `tenant_id`
- ✅ Solo permiten modificar datos propios
- ✅ Permiten lectura pública de datos activos (servicios, blog, etc.)

## 📊 Monitoring y Analytics

## 📝 Planes y Limitaciones

| Feature             | Esencial | Profesional | Premium    |
| ------------------- | -------- | ----------- | ---------- |
| **Precio**          | $590/mes | $990/mes    | $1,490/mes |
| **Panel Admin**     | ❌       | ✅          | ✅         |
| **Stripe**          | ❌       | ✅          | ✅         |
| **Email Marketing** | ❌       | ✅          | ✅         |
| **Blog**            | ❌       | ✅          | ✅         |
| **Max Servicios**   | 10       | 50          | ∞          |
| **Max Recursos**    | 5        | 30          | ∞          |
| **Emails/mes**      | 0        | 500         | 2,000      |
| **Storage**         | 50 MB    | 200 MB      | 1 GB       |

Ver `src/config/plans.ts` para detalles completos.

---

## 🤝 Soporte

### Documentación Adicional

- [Next.js 15 Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [Stripe Docs](https://stripe.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 📄 Licencia

© 2025 DEVRI. Todos los derechos reservados.

Este código es propiedad privada y no puede ser redistribuido sin permiso.
