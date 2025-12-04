import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/server';

export async function POST(request: NextRequest) {
  try {
    const { resourceId, resourceName, price, customerName, customerEmail, customerPhone, tenantId, resourceUrl } =
      await request.json();

    // Validate required fields
    if (!resourceId || !resourceName || !price || !customerName || !customerEmail || !customerPhone || !tenantId || !resourceUrl) {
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
              name: resourceName,
              description: 'Recurso digital descargable',
            },
            unit_amount: price, // En centavos
          },
          quantity: 1,
        },
      ],
      customer_email: customerEmail,
      metadata: {
        tenant_id: tenantId,
        item_type: 'resource',
        item_id: resourceId,
        item_name: resourceName,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        resource_url: resourceUrl,
      },
      success_url: `${baseUrl}/recursos/exito?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/recursos/checkout/${resourceId}`,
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
