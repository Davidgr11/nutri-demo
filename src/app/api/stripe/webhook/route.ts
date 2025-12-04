import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/server';
import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';

// Disable body parsing, need raw body for webhook signature verification
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Invalid signature', details: err instanceof Error ? err.message : 'Unknown error' },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const {
      tenant_id,
      item_type,
      item_id,
      item_name,
      customer_name,
      customer_email,
      customer_phone,
      agenda_url,
      resource_url,
    } = session.metadata || {};

    if (!tenant_id || !item_type || !item_id || !item_name) {
      console.error('Missing metadata in session:', session.id);
      return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
    }

    try {
      const clientEmail = customer_email || session.customer_email || session.customer_details?.email || '';
      const clientName = customer_name || session.customer_details?.name || null;

      // Buscar o crear cliente
      let client;
      const { data: existingClient } = await supabase
        .from('clients')
        .select('*')
        .eq('tenant_id', tenant_id)
        .eq('email', clientEmail)
        .single();

      if (existingClient) {
        // Actualizar información del cliente si es necesario
        const { data: updatedClient } = await supabase
          .from('clients')
          .update({
            name: clientName || existingClient.name,
            phone: customer_phone || existingClient.phone,
          })
          .eq('id', existingClient.id)
          .select()
          .single();

        client = updatedClient || existingClient;
      } else {
        const { data: newClient, error: clientError } = await supabase
          .from('clients')
          .insert({
            tenant_id,
            email: clientEmail,
            name: clientName,
            phone: customer_phone || null,
            source: 'stripe',
          })
          .select()
          .single();

        if (clientError) {
          console.error('Error creating client:', clientError);
          throw clientError;
        }
        client = newClient;
      }

      // ⚠️ IMPORTANTE: Validar que amount_total existe
      const amountTotal = session.amount_total;

      // Log detallado para debugging
      console.log('💰 Stripe Webhook - Payment Details:', {
        session_id: session.id,
        amount_total: session.amount_total,
        amount_subtotal: session.amount_subtotal,
        payment_status: session.payment_status,
        status: session.status,
        currency: session.currency,
      });

      if (!amountTotal || amountTotal === 0) {
        console.error('⚠️ WARNING: amount_total is 0 or undefined!', {
          session_id: session.id,
          amount_total: session.amount_total,
          payment_status: session.payment_status,
        });
      }

      // Registrar compra
      const { error: purchaseError } = await supabase.from('purchases').insert({
        tenant_id,
        client_id: client.id,
        item_type: item_type as 'service' | 'resource',
        item_id,
        item_name,
        amount: amountTotal || 0, // En centavos
        stripe_payment_id: session.payment_intent as string,
        stripe_checkout_id: session.id,
        status: 'completed',
        resource_url: resource_url || null,
        metadata: {
          customer_email: clientEmail,
          customer_name: clientName,
          customer_phone: customer_phone,
          agenda_url: agenda_url,
          resource_url: resource_url,
        },
      });

      if (purchaseError) {
        console.error('Error creating purchase:', purchaseError);
        throw purchaseError;
      }

      console.log('✅ Purchase recorded successfully:', {
        client_email: client.email,
        client_name: client.name,
        item_name,
        amount_in_cents: amountTotal,
        amount_in_currency: amountTotal ? (amountTotal / 100) : 0,
      });
    } catch (error) {
      console.error('Error processing webhook:', error);
      return NextResponse.json({ error: 'Error processing payment' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
