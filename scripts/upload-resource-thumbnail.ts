/**
 * Script para subir thumbnails de recursos al bucket de Supabase
 *
 * Cómo usar:
 * 1. Asegúrate de tener las variables de entorno configuradas en .env.local
 * 2. Coloca tus imágenes en la carpeta public/images/resources/
 * 3. Ejecuta: npx tsx scripts/upload-resource-thumbnail.ts
 *
 * El script:
 * - Sube las imágenes al bucket 'resource-thumbnails'
 * - Genera las URLs públicas
 * - Las imprime para que puedas copiarlas al admin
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

// Configuración
const BUCKET_NAME = 'resource-thumbnails';
const LOCAL_IMAGES_PATH = path.join(__dirname, '..', 'public', 'images', 'resources');

async function ensureBucketExists() {
  console.log(`🔍 Verificando bucket '${BUCKET_NAME}'...`);

  const { data: buckets, error: listError } = await supabase.storage.listBuckets();

  if (listError) {
    console.error('❌ Error al listar buckets:', listError);
    return false;
  }

  const bucketExists = buckets?.some((bucket) => bucket.name === BUCKET_NAME);

  if (bucketExists) {
    console.log(`✅ El bucket '${BUCKET_NAME}' ya existe`);
    return true;
  }

  console.log(`📦 Creando bucket '${BUCKET_NAME}'...`);
  const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
    public: true,
    fileSizeLimit: 5242880, // 5MB
    allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'],
  });

  if (createError) {
    console.error('❌ Error al crear bucket:', createError);
    return false;
  }

  console.log(`✅ Bucket '${BUCKET_NAME}' creado exitosamente`);
  return true;
}

async function uploadFile(filePath: string, fileName: string) {
  try {
    console.log(`📤 Subiendo ${fileName}...`);

    // Leer el archivo
    const fileBuffer = fs.readFileSync(filePath);

    // Determinar el content type
    const ext = path.extname(fileName).toLowerCase();
    const contentType =
      ext === '.png'
        ? 'image/png'
        : ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.webp'
            ? 'image/webp'
            : ext === '.gif'
              ? 'image/gif'
              : 'image/jpeg';

    // Subir el archivo
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, fileBuffer, {
        contentType,
        upsert: true, // Permite sobrescribir si ya existe
      });

    if (error) {
      console.error(`❌ Error al subir ${fileName}:`, error);
      return null;
    }

    // Obtener la URL pública
    const {
      data: { publicUrl },
    } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

    console.log(`✅ Subido: ${fileName}`);
    return publicUrl;
  } catch (error) {
    console.error(`❌ Error inesperado al procesar ${fileName}:`, error);
    return null;
  }
}

async function main() {
  console.log('🚀 Iniciando script de subida de thumbnails de recursos\n');

  // Verificar que el bucket existe
  const bucketReady = await ensureBucketExists();
  if (!bucketReady) {
    console.error('❌ No se pudo preparar el bucket');
    process.exit(1);
  }

  console.log('');

  // Verificar si existe la carpeta local
  if (!fs.existsSync(LOCAL_IMAGES_PATH)) {
    console.log(
      `📁 La carpeta ${LOCAL_IMAGES_PATH} no existe. Vamos a crear una estructura de ejemplo.`
    );
    console.log('\n💡 Coloca tus imágenes en public/images/resources/ y ejecuta el script nuevamente.');
    console.log('\n📝 Formatos aceptados: .png, .jpg, .jpeg, .webp, .gif');
    console.log('📏 Tamaño máximo: 5MB');
    process.exit(0);
  }

  // Leer archivos de la carpeta
  const files = fs.readdirSync(LOCAL_IMAGES_PATH).filter((file) => {
    const ext = path.extname(file).toLowerCase();
    return ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext);
  });

  if (files.length === 0) {
    console.log(`📁 No se encontraron imágenes en ${LOCAL_IMAGES_PATH}`);
    console.log('\n💡 Coloca tus imágenes allí y ejecuta el script nuevamente.');
    process.exit(0);
  }

  console.log(`📂 Encontradas ${files.length} imágenes:\n`);

  const results: { fileName: string; url: string | null }[] = [];

  // Subir cada archivo
  for (const file of files) {
    const filePath = path.join(LOCAL_IMAGES_PATH, file);
    const publicUrl = await uploadFile(filePath, file);
    results.push({ fileName: file, url: publicUrl });
  }

  // Mostrar resumen
  console.log('\n📋 Resumen de URLs generadas:');
  console.log('─'.repeat(80));

  results.forEach(({ fileName, url }) => {
    if (url) {
      console.log(`\n📄 ${fileName}`);
      console.log(`🔗 ${url}`);
    }
  });

  console.log('\n' + '─'.repeat(80));
  console.log('\n✨ ¡Listo! Copia las URLs de arriba y úsalas en el admin panel.');
  console.log('💡 Tip: Puedes acceder al bucket directamente en el panel de Supabase:');
  console.log(`   ${supabaseUrl}/storage/v1/object/public/${BUCKET_NAME}/`);
}

// Ejecutar el script
main().catch((error) => {
  console.error('❌ Error fatal:', error);
  process.exit(1);
});
