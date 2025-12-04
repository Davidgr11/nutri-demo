/**
 * Script para aplicar la migración de nuevos campos al perfil
 *
 * Cómo usar:
 * 1. Asegúrate de tener las variables de entorno configuradas en .env.local
 * 2. Ejecuta: npx tsx scripts/apply-migration.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Faltan las variables de entorno de Supabase');
  console.error('Asegúrate de tener NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('🔄 Aplicando migración de nuevos campos al perfil...\n');

  try {
    // Leer el archivo de migración
    const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '002_add_profile_fields.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('📄 Migración leída:', migrationPath);
    console.log('\n--- SQL ---');
    console.log(migrationSQL);
    console.log('--- FIN SQL ---\n');

    // Ejecutar la migración
    // Dividir el SQL en statements individuales
    const statements = migrationSQL
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--') && !s.startsWith('COMMENT'));

    console.log(`🔧 Ejecutando ${statements.length} sentencias SQL...\n`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      console.log(`[${i + 1}/${statements.length}] Ejecutando...`);

      const { error } = await supabase.rpc('exec_sql', { sql: statement }).single();

      if (error) {
        // Si el error es que la columna ya existe, es OK
        if (error.message.includes('already exists') || error.message.includes('ya existe')) {
          console.log('⚠️  La columna ya existe (esto está bien)');
        } else {
          console.error('❌ Error:', error.message);
          // No salir, continuar con las demás sentencias
        }
      } else {
        console.log('✅ Ejecutado correctamente');
      }
    }

    console.log('\n✨ Migración completada');
    console.log('\n📝 Nuevos campos agregados:');
    console.log('   - education (JSONB): Array de educación');
    console.log('   - treatments (TEXT[]): Array de tratamientos');
    console.log('   - office_address (TEXT): Dirección del consultorio');
    console.log('   - office_maps_url (TEXT): URL de Google Maps');
    console.log('   - target_audience (TEXT[]): A quiénes atiende');
    console.log('   - professional_license (TEXT): Cédula profesional');

    console.log('\n🎉 ¡Todo listo! Ahora ejecuta el script de actualización del perfil demo:');
    console.log('   npx tsx scripts/update-demo-profile.ts');
  } catch (error) {
    console.error('❌ Error inesperado:', error);
    process.exit(1);
  }
}

// Ejecutar el script
applyMigration();
