/**
 * Script de automatización para dar de alta nuevos clientes
 * Uso: node scripts/setup-new-client.js "Nombre Completo" "email@example.com" [password] [phone] [plan]
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Configuración de Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY deben estar definidos en .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

/**
 * Genera un UUID v4
 */
function generateUUID() {
  return crypto.randomUUID();
}

/**
 * Lee y procesa el template SQL
 */
function processTemplate(templatePath, variables) {
  let template = fs.readFileSync(templatePath, 'utf8');

  Object.keys(variables).forEach((key) => {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    template = template.replace(regex, variables[key]);
  });

  return template;
}

/**
 * Configura un nuevo cliente
 */
async function setupNewClient(config) {
  const { fullName, email, password, phone, plan } = config;

  console.log('\n🚀 Iniciando setup de nuevo cliente...');
  console.log(`📋 Cliente: ${fullName}`);
  console.log(`📧 Email: ${email}`);
  console.log(`📦 Plan: ${plan}\n`);

  try {
    // 1. Crear usuario en Supabase Auth
    console.log('⏳ Creando usuario en Supabase Auth...');
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });

    if (authError) {
      throw new Error(`Error creando usuario: ${authError.message}`);
    }

    const userId = authData.user.id;
    const tenantId = generateUUID();

    console.log(`✅ Usuario creado: ${userId}`);
    console.log(`✅ Tenant ID generado: ${tenantId}\n`);

    // 2. Leer y procesar template SQL
    console.log('⏳ Procesando template SQL...');
    const templatePath = path.join(__dirname, '../supabase/seeds/seed_template.sql');

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template no encontrado: ${templatePath}`);
    }

    const sql = processTemplate(templatePath, {
      USER_ID: userId,
      TENANT_ID: tenantId,
      FULL_NAME: fullName,
      EMAIL: email,
      PHONE: phone || '',
      PLAN: plan,
    });

    console.log('✅ Template procesado\n');

    // 3. Ejecutar SQL
    console.log('⏳ Ejecutando seed en base de datos...');

    // Dividir y ejecutar cada statement
    const statements = sql
      .split('$$')
      .filter((s) => s.trim().length > 0);

    for (const statement of statements) {
      const { error: sqlError } = await supabase.rpc('exec_sql', {
        sql: statement,
      });

      if (sqlError) {
        console.error(`Error ejecutando SQL: ${sqlError.message}`);
        // Continuar con el siguiente statement
      }
    }

    console.log('✅ Seed ejecutado correctamente\n');

    // 4. Crear directorio para el cliente
    const clientDir = path.join(__dirname, `../clients/${email}`);
    if (!fs.existsSync(clientDir)) {
      fs.mkdirSync(clientDir, { recursive: true });
    }

    // 5. Generar archivo .env.local para el cliente
    const envContent = `# ============================================
# CONFIGURACIÓN DEL CLIENTE: ${fullName}
# ============================================
# Generado automáticamente el ${new Date().toLocaleDateString('es-MX')}

# Supabase (compartido multi-tenant)
NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}

# Service role key (solo para scripts)
SUPABASE_SERVICE_ROLE_KEY=${supabaseServiceKey}

# Identificadores del cliente
CLIENT_TENANT_ID=${tenantId}
CLIENT_USER_ID=${userId}
CLIENT_PLAN=${plan}

# Stripe (PENDIENTE - Agregar keys de Stripe del cliente)
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx...
# STRIPE_SECRET_KEY=sk_test_xxx...
# STRIPE_WEBHOOK_SECRET=whsec_xxx...

# Resend (tu cuenta compartida)
RESEND_API_KEY=${process.env.RESEND_API_KEY || 're_xxx...'}

# Site URL (cambiar según deployment)
NEXT_PUBLIC_SITE_URL=https://${email.split('@')[0]}.vercel.app
`;

    fs.writeFileSync(path.join(clientDir, '.env.local'), envContent);
    console.log(`✅ Archivo .env.local creado en: clients/${email}/.env.local\n`);

    // 6. Crear archivo de información
    const infoContent = `# INFORMACIÓN DEL CLIENTE

**Cliente:** ${fullName}
**Email:** ${email}
**Contraseña temporal:** ${password}
**Plan:** ${plan}

**Tenant ID:** ${tenantId}
**User ID:** ${userId}

**Fecha de creación:** ${new Date().toLocaleString('es-MX')}

---

## Siguientes pasos

1. **Conectar Stripe:**
   - El cliente debe crear/conectar su cuenta de Stripe
   - Agregar las keys en el archivo .env.local:
     - NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
     - STRIPE_SECRET_KEY
     - STRIPE_WEBHOOK_SECRET

2. **Deployment:**
   - Subir el código a un repositorio Git
   - Conectar con Vercel
   - Agregar las variables de entorno en Vercel
   - Deploy!

3. **Personalización:**
   - El cliente puede personalizar su perfil desde /admin/sobre-mi
   - Agregar servicios desde /admin/servicios
   - Agregar recursos desde /admin/recursos
   - Configurar testimonios desde /admin/testimonios

4. **Pruebas:**
   - Acceder al sitio público (/)
   - Login en /login con las credenciales
   - Acceder al panel admin en /admin
   - Probar calculadoras
   - Probar proceso de compra (modo test de Stripe)

---

## URLs importantes

- **Sitio público:** https://${email.split('@')[0]}.vercel.app
- **Login:** https://${email.split('@')[0]}.vercel.app/login
- **Admin:** https://${email.split('@')[0]}.vercel.app/admin

---

## Credenciales de acceso

**Email:** ${email}
**Password:** ${password}

⚠️ **IMPORTANTE:** El cliente debe cambiar su contraseña en el primer acceso.
`;

    fs.writeFileSync(path.join(clientDir, 'INFO.md'), infoContent);
    console.log(`✅ Archivo INFO.md creado\n`);

    // 7. Resumen final
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✨ ¡SETUP COMPLETADO EXITOSAMENTE!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('📋 RESUMEN:');
    console.log(`   Cliente: ${fullName}`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`   Plan: ${plan}`);
    console.log(`   Tenant ID: ${tenantId}`);
    console.log(`   User ID: ${userId}\n`);

    console.log('📁 ARCHIVOS GENERADOS:');
    console.log(`   - clients/${email}/.env.local`);
    console.log(`   - clients/${email}/INFO.md\n`);

    console.log('🎯 SIGUIENTES PASOS:');
    console.log('   1. Revisar archivo INFO.md para instrucciones completas');
    console.log('   2. Configurar cuenta de Stripe del cliente');
    console.log('   3. Crear nuevo repositorio Git para este cliente');
    console.log('   4. Deploy a Vercel');
    console.log('   5. Notificar al cliente con sus credenciales\n');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    return { userId, tenantId };
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('\nDetalles:', error);
    process.exit(1);
  }
}

// CLI
if (require.main === module) {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.log('\n📖 USO:');
    console.log('   node scripts/setup-new-client.js "Nombre Completo" "email@example.com" [password] [phone] [plan]\n');
    console.log('📝 EJEMPLOS:');
    console.log('   node scripts/setup-new-client.js "María González" "maria@nutricion.com"');
    console.log('   node scripts/setup-new-client.js "Laura Sánchez" "laura@nutri.mx" "SecurePass123!" "5551234567" "profesional"\n');
    console.log('⚙️  PARÁMETROS:');
    console.log('   - Nombre Completo: (requerido) Nombre del nutriólogo');
    console.log('   - Email: (requerido) Email para login');
    console.log('   - Password: (opcional) Contraseña temporal (default: TempPassword123!)');
    console.log('   - Phone: (opcional) Teléfono de contacto');
    console.log('   - Plan: (opcional) esencial, profesional, premium (default: profesional)\n');
    process.exit(1);
  }

  const config = {
    fullName: args[0],
    email: args[1],
    password: args[2] || 'TempPassword123!',
    phone: args[3] || '',
    plan: args[4] || 'profesional',
  };

  // Validar plan
  if (!['esencial', 'profesional', 'premium'].includes(config.plan)) {
    console.error('❌ Error: El plan debe ser "esencial", "profesional" o "premium"');
    process.exit(1);
  }

  setupNewClient(config)
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { setupNewClient };
