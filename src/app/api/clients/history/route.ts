import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const supabase = await createClient();

    // Buscar cliente por email
    const { data: clients } = await supabase.from('clients').select('id, tenant_id').eq('email', email);

    if (!clients || clients.length === 0) {
      return NextResponse.json({ purchases: [] });
    }

    // Obtener todas las compras de este email (puede tener compras con diferentes nutriólogas)
    const clientIds = clients.map((c) => c.id);
    const { data: purchases, error } = await supabase
      .from('purchases')
      .select('*')
      .in('client_id', clientIds)
      .order('purchased_at', { ascending: false });

    if (error) {
      console.error('Error fetching purchases:', error);
      return NextResponse.json({ error: 'Error fetching purchases' }, { status: 500 });
    }

    return NextResponse.json({ purchases: purchases || [] });
  } catch (error) {
    console.error('Error in history route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
