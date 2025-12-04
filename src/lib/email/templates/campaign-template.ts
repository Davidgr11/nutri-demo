/**
 * Template de email para campañas de marketing
 * Diseño simple y responsive
 */

interface CampaignEmailProps {
  nutritionistName: string;
  campaignTitle: string;
  campaignDescription: string;
  ctaText: string;
  ctaLink: string;
}

export function generateCampaignEmail({
  nutritionistName,
  campaignTitle,
  campaignDescription,
  ctaText,
  ctaLink,
}: CampaignEmailProps): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${campaignTitle}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333333;
      background-color: #f4f4f4;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
    }
    .header {
      background-color: #f5576c;
      padding: 40px 30px;
      text-align: center;
    }
    .header h1 {
      color: #ffffff;
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .header p {
      color: #ffffff;
      font-size: 16px;
      opacity: 0.95;
    }
    .content {
      padding: 40px 30px;
    }
    .content h2 {
      color: #2d3748;
      font-size: 24px;
      margin-bottom: 20px;
      font-weight: 600;
    }
    .content p {
      color: #4a5568;
      font-size: 16px;
      margin-bottom: 20px;
      line-height: 1.8;
    }
    .cta-button {
      display: inline-block;
      background-color: #f5576c;
      color: #ffffff !important;
      text-decoration: none;
      padding: 14px 40px;
      border-radius: 50px;
      font-size: 16px;
      font-weight: 600;
      margin: 20px 0;
    }
    .footer {
      background-color: #f7fafc;
      padding: 30px;
      text-align: center;
      border-top: 1px solid #e2e8f0;
    }
    .footer p {
      color: #718096;
      font-size: 14px;
      margin-bottom: 10px;
    }
    .footer a {
      color: #f5576c;
      text-decoration: none;
    }
    @media only screen and (max-width: 600px) {
      .header h1 {
        font-size: 24px;
      }
      .content {
        padding: 30px 20px;
      }
      .content h2 {
        font-size: 20px;
      }
      .cta-button {
        display: block;
        text-align: center;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <!-- Header -->
    <div class="header">
      <h1>🍎💚 ${nutritionistName}</h1>
      <p>Nutrición y Bienestar</p>
    </div>

    <!-- Content -->
    <div class="content">
      <h2>${campaignTitle}</h2>
      <p>${campaignDescription.replace(/\n/g, '<br>')}</p>

      <div style="text-align: center;">
        <a href="${ctaLink}" class="cta-button" target="_blank" rel="noopener noreferrer">
          ${ctaText}
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p><strong>${nutritionistName}</strong></p>
      <p>Experta en nutrición personalizada</p>
      <p style="margin-top: 20px; font-size: 12px; color: #a0aec0;">
        Recibiste este correo porque eres cliente de ${nutritionistName}.
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
