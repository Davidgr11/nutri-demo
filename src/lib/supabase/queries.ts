/**
 * Queries reutilizables para Supabase
 * Funciones helper para interactuar con la base de datos
 */

import type { SupabaseClient } from './client';
import type { SupabaseServer } from './server';

type Client = SupabaseClient | SupabaseServer;

/**
 * Obtiene el tenant_id del usuario autenticado
 */
export async function getMyTenantId(supabase: Client): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from('user_profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single();

  return data?.tenant_id || null;
}

/**
 * Obtiene el perfil del usuario autenticado
 */
export async function getMyProfile(supabase: Client) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }

  return data;
}

/**
 * Obtiene el perfil público de una nutrióloga por tenant_id
 */
export async function getPublicProfile(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('tenant_id', tenantId)
    .single();

  if (error) {
    console.error('Error fetching public profile:', error);
    return null;
  }

  return data;
}

/**
 * Obtiene servicios activos de un tenant
 */
export async function getActiveServices(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error fetching services:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene recursos activos de un tenant
 */
export async function getActiveResources(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error fetching resources:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene testimonios activos de un tenant
 */
export async function getActiveTestimonials(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error fetching testimonials:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene promociones activas de un tenant
 */
export async function getActivePromotions(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('promotions')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching promotions:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene FAQs activas de un tenant
 */
export async function getActiveFAQs(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error fetching faqs:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene blog posts publicados de un tenant
 */
export async function getPublishedBlogPosts(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Error fetching blog posts:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene configuración del sitio de un tenant
 */
export async function getSiteConfig(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('site_config')
    .select('*')
    .eq('tenant_id', tenantId)
    .single();

  if (error) {
    console.error('Error fetching site config:', error);
    return null;
  }

  return data;
}

/**
 * Obtiene clientes de un tenant
 */
export async function getClients(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching clients:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene compras de un tenant
 */
export async function getPurchases(supabase: Client, tenantId: string) {
  const { data, error } = await supabase
    .from('purchases')
    .select('*, clients(*)')
    .eq('tenant_id', tenantId)
    .order('purchased_at', { ascending: false });

  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }

  return data || [];
}

/**
 * Obtiene compras de un cliente por email (sin auth)
 */
export async function getPurchasesByEmail(supabase: Client, email: string) {
  // Primero buscar el cliente
  const { data: clientData } = await supabase
    .from('clients')
    .select('id, tenant_id')
    .eq('email', email)
    .limit(1);

  if (!clientData || clientData.length === 0) {
    return [];
  }

  const client = clientData[0];

  // Obtener compras del cliente
  const { data, error } = await supabase
    .from('purchases')
    .select('*')
    .eq('client_id', client.id)
    .eq('tenant_id', client.tenant_id)
    .order('purchased_at', { ascending: false });

  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }

  return data || [];
}

/**
 * Crea o actualiza un cliente
 */
export async function upsertClient(
  supabase: Client,
  tenantId: string,
  clientData: {
    email: string;
    name?: string;
    phone?: string;
    source?: string;
    notes?: string;
  }
) {
  const { data, error } = await supabase
    .from('clients')
    .upsert(
      {
        tenant_id: tenantId,
        ...clientData,
      },
      {
        onConflict: 'tenant_id,email',
      }
    )
    .select()
    .single();

  if (error) {
    console.error('Error upserting client:', error);
    throw error;
  }

  return data;
}

/**
 * Registra una compra
 */
export async function createPurchase(
  supabase: Client,
  purchaseData: {
    tenant_id: string;
    client_id: string;
    item_type: 'service' | 'resource';
    item_id: string;
    item_name: string;
    amount: number;
    stripe_payment_id?: string;
    stripe_checkout_id?: string;
    status?: 'completed' | 'pending' | 'failed' | 'refunded';
    metadata?: Record<string, unknown>;
  }
) {
  const { data, error } = await supabase
    .from('purchases')
    .insert(purchaseData)
    .select()
    .single();

  if (error) {
    console.error('Error creating purchase:', error);
    throw error;
  }

  return data;
}

/**
 * Registra actividad en el log
 */
export async function logActivity(
  supabase: Client,
  tenantId: string,
  action: string,
  description?: string,
  metadata?: Record<string, unknown>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from('activity_log').insert({
    tenant_id: tenantId,
    user_id: user?.id || null,
    action,
    description,
    metadata,
  });

  if (error) {
    console.error('Error logging activity:', error);
  }
}

/**
 * Actualiza contador de descargas de un recurso
 */
export async function incrementResourceDownloads(supabase: Client, resourceId: string) {
  const { error } = await supabase.rpc('increment_resource_downloads', {
    resource_id: resourceId,
  });

  if (error) {
    console.error('Error incrementing downloads:', error);
  }
}
