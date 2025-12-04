/**
 * Script para actualizar el perfil demo con los nuevos campos
 *
 * Cómo usar:
 * 1. Asegúrate de tener las variables de entorno configuradas en .env.local
 * 2. Ejecuta: npx tsx scripts/update-demo-profile.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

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

// Datos de ejemplo para el perfil demo
const demoProfileData = {
  education: [
    {
      degree: 'Licenciatura en Nutrición',
      school: 'Universidad Nacional Autónoma de México',
      year: 2018,
    },
    {
      degree: 'Maestría en Nutrición Clínica',
      school: 'Instituto Politécnico Nacional',
      year: 2020,
    },
  ],
  treatments: [
    'Plan Alimenticio Personalizado',
    'Asesoría Nutricional',
    'Control de Peso',
    'Nutrición Deportiva',
    'Manejo de Enfermedades Metabólicas',
  ],
  specialties: [
    'Nutrición Clínica',
    'Nutrición Deportiva',
    'Pérdida de Peso',
    'Diabetes',
  ],
  target_audience: [
    'Adultos',
    'Deportistas',
    'Personas con Diabetes',
    'Personas con Obesidad',
  ],
  professional_license: '12345678',
  office_address: 'Av. Insurgentes Sur 1234, Col. Del Valle, CP 03100, Ciudad de México, CDMX',
  office_maps_url: 'https://maps.google.com/?q=19.3687,-99.1716',
  certifications: [
    {
      name: 'Certificación en Nutrición Deportiva',
      institution: 'International Sports Sciences Association',
      year: 2019,
    },
    {
      name: 'Certificación en Diabetes',
      institution: 'Asociación Mexicana de Diabetes',
      year: 2021,
    },
  ],
};

async function updateDemoProfile() {
  console.log('🔍 Buscando perfil demo...');

  try {
    // Obtener el primer perfil (asumiendo que es el demo)
    const { data: profiles, error: fetchError } = await supabase
      .from('user_profiles')
      .select('id, email, full_name')
      .limit(1);

    if (fetchError) {
      console.error('❌ Error al buscar perfiles:', fetchError);
      process.exit(1);
    }

    if (!profiles || profiles.length === 0) {
      console.error('❌ No se encontró ningún perfil en la base de datos');
      console.log('💡 Sugerencia: Crea un usuario primero a través de la aplicación');
      process.exit(1);
    }

    const profile = profiles[0];
    if (!profile) {
      console.error('❌ No se encontró perfil');
      process.exit(1);
    }
    console.log(`✅ Perfil encontrado: ${profile.full_name} (${profile.email})`);
    console.log(`📝 ID: ${profile.id}`);

    // Actualizar el perfil con los nuevos campos
    console.log('\n🔄 Actualizando perfil con nuevos campos...');
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update(demoProfileData)
      .eq('id', profile.id);

    if (updateError) {
      console.error('❌ Error al actualizar perfil:', updateError);
      process.exit(1);
    }

    console.log('✅ Perfil actualizado exitosamente');
    console.log('\n📊 Datos actualizados:');
    console.log(`   - Educación: ${demoProfileData.education.length} registros`);
    console.log(`   - Certificaciones: ${demoProfileData.certifications.length} registros`);
    console.log(`   - Especialidades: ${demoProfileData.specialties.length} items`);
    console.log(`   - Tratamientos: ${demoProfileData.treatments.length} items`);
    console.log(`   - Público objetivo: ${demoProfileData.target_audience.length} items`);
    console.log(`   - Cédula profesional: ${demoProfileData.professional_license}`);
    console.log(`   - Dirección: ${demoProfileData.office_address}`);
    console.log(`   - Maps URL: ${demoProfileData.office_maps_url}`);

    console.log('\n✨ ¡Listo! Ahora puedes revisar el perfil en el admin panel.');
  } catch (error) {
    console.error('❌ Error inesperado:', error);
    process.exit(1);
  }
}

// Ejecutar el script
updateDemoProfile();
