import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const {
      serviceId,
      serviceName,
      price,
      customerName,
      customerEmail,
      customerPhone,
      tenantId,
      agendaUrl,
    } = await request.json();

    // Validate required fields
    if (!serviceId || !serviceName || !price || !customerName || !customerEmail || !customerPhone || !tenantId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    // Crear Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'mxn',
            product_data: {
              name: serviceName,
              description: 'Consulta nutricional',
            },
            unit_amount: price, // En centavos
          },
          quantity: 1,
        },
      ],
      customer_email: customerEmail,
      metadata: {
        tenant_id: tenantId,
        item_type: 'service',
        item_id: serviceId,
        item_name: serviceName,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        agenda_url: agendaUrl || '',
      },
      success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout/${serviceId}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
