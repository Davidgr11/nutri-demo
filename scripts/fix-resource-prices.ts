/**
 * Script para corregir precios de recursos que puedan estar en centavos
 *
 * Este script revisa todos los recursos y convierte los precios que estén
 * en centavos (> 10000) a pesos
 *
 * Cómo usar:
 * 1. Asegúrate de tener las variables de entorno configuradas en .env.local
 * 2. Ejecuta: npx tsx scripts/fix-resource-prices.ts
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

async function fixResourcePrices() {
  console.log('🔍 Buscando recursos con precios incorrectos...\n');

  try {
    // Obtener todos los recursos
    const { data: resources, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ Error al obtener recursos:', error);
      process.exit(1);
    }

    if (!resources || resources.length === 0) {
      console.log('📭 No hay recursos en la base de datos');
      process.exit(0);
    }

    console.log(`📦 Se encontraron ${resources.length} recursos`);

    let fixedCount = 0;
    const fixes: Array<{ id: string; title: string; oldPrice: number; newPrice: number }> = [];

    // Revisar cada recurso
    for (const resource of resources) {
      // Si el precio es mayor a 10000, probablemente está en centavos
      if (resource.price > 10000) {
        const oldPrice = resource.price;
        const newPrice = oldPrice / 100;

        // Actualizar el precio
        const { error: updateError } = await supabase
          .from('resources')
          .update({ price: newPrice })
          .eq('id', resource.id);

        if (updateError) {
          console.error(`❌ Error al actualizar recurso ${resource.id}:`, updateError);
          continue;
        }

        fixes.push({
          id: resource.id,
          title: resource.title,
          oldPrice,
          newPrice,
        });

        fixedCount++;
      }
    }

    // Mostrar resultados
    console.log('\n' + '='.repeat(80));
    console.log('📊 RESULTADOS');
    console.log('='.repeat(80));

    if (fixedCount === 0) {
      console.log('\n✅ Todos los precios están correctos. No se necesitaron correcciones.');
    } else {
      console.log(`\n✅ Se corrigieron ${fixedCount} recursos:\n`);

      fixes.forEach((fix, index) => {
        console.log(`${index + 1}. ${fix.title}`);
        console.log(`   ID: ${fix.id}`);
        console.log(`   Precio anterior: $${fix.oldPrice.toFixed(2)} (en centavos)`);
        console.log(`   Precio corregido: $${fix.newPrice.toFixed(2)} MXN`);
        console.log('');
      });
    }

    console.log('='.repeat(80));
    console.log('\n✨ ¡Script completado exitosamente!');
  } catch (error) {
    console.error('❌ Error inesperado:', error);
    process.exit(1);
  }
}

// Ejecutar el script
fixResourcePrices();
