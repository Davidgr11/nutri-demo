import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { createClient } from '@/lib/supabase/server';
import { generateCampaignEmail } from '@/lib/email/templates/campaign-template';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const { campaignTitle, campaignDescription, ctaText, ctaLink } = await request.json();

    if (!campaignTitle || !campaignDescription || !ctaText || !ctaLink) {
      return NextResponse.json({ error: 'Todos los campos son requeridos' }, { status: 400 });
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: 'RESEND_API_KEY no esta configurada' },
        { status: 500 }
      );
    }

    if (!process.env.RESEND_FROM_EMAIL) {
      return NextResponse.json(
        { error: 'RESEND_FROM_EMAIL no esta configurada' },
        { status: 500 }
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('tenant_id, full_name')
      .eq('id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'Perfil no encontrado' }, { status: 404 });
    }

    const { data: clients } = await supabase
      .from('clients')
      .select('email, name')
      .eq('tenant_id', profile.tenant_id);

    if (!clients || clients.length === 0) {
      return NextResponse.json(
        { error: 'No hay clientes para enviar la campana' },
        { status: 400 }
      );
    }

    const emailHtml = generateCampaignEmail({
      nutritionistName: profile.full_name || 'Tu Nutri\u00f3loga',
      campaignTitle,
      campaignDescription,
      ctaText,
      ctaLink,
    });

    // Enviar emails con delay para evitar rate limiting
    const results = [];
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < clients.length; i++) {
      const client = clients[i];

      try {
        const result = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL!,
          to: client.email,
          subject: campaignTitle,
          html: emailHtml,
        });

        results.push({ status: 'fulfilled', value: result });
        successCount++;
        console.log(`Email ${i + 1}/${clients.length} enviado a ${client.email}`);
      } catch (error) {
        results.push({ status: 'rejected', reason: error });
        failCount++;
        console.error(`Error enviando a ${client.email}:`, error);
      }

      // Delay de 1 segundo entre emails (excepto en el último)
      if (i < clients.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const { data: campaign, error: campaignError } = await supabase
      .from('email_campaigns')
      .insert({
        tenant_id: profile.tenant_id,
        title: campaignTitle,
        description: campaignDescription,
        cta_text: ctaText,
        cta_link: ctaLink,
        recipients_count: clients.length,
        sent_count: successCount,
        failed_count: failCount,
        status: successCount > 0 ? 'sent' : 'failed',
        sent_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (campaignError) {
      console.error('Error saving campaign:', campaignError);
    }

    return NextResponse.json({
      success: true,
      campaign,
      sent: successCount,
      failed: failCount,
      total: clients.length,
    });
  } catch (error) {
    console.error('Error sending campaign:', error);
    return NextResponse.json(
      {
        error: 'Error al enviar la campana',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
