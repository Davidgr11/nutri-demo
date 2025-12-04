/**
 * Types personalizados de la aplicación
 */

import type { Database } from './database.types';

// Tipos de las tablas para uso más sencillo
export type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
export type Service = Database['public']['Tables']['services']['Row'];
export type Resource = Database['public']['Tables']['resources']['Row'];
export type Testimonial = Database['public']['Tables']['testimonials']['Row'];
export type Promotion = Database['public']['Tables']['promotions']['Row'];
export type FAQ = Database['public']['Tables']['faqs']['Row'];
export type Client = Database['public']['Tables']['clients']['Row'];
export type Purchase = Database['public']['Tables']['purchases']['Row'];
export type BlogPost = Database['public']['Tables']['blog_posts']['Row'];
export type EmailCampaign = Database['public']['Tables']['email_campaigns']['Row'];
export type SiteConfig = Database['public']['Tables']['site_config']['Row'];
export type ActivityLog = Database['public']['Tables']['activity_log']['Row'];

// Tipos para inserts
export type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert'];
export type ServiceInsert = Database['public']['Tables']['services']['Insert'];
export type ResourceInsert = Database['public']['Tables']['resources']['Insert'];
export type TestimonialInsert = Database['public']['Tables']['testimonials']['Insert'];
export type PromotionInsert = Database['public']['Tables']['promotions']['Insert'];
export type FAQInsert = Database['public']['Tables']['faqs']['Insert'];
export type ClientInsert = Database['public']['Tables']['clients']['Insert'];
export type PurchaseInsert = Database['public']['Tables']['purchases']['Insert'];
export type BlogPostInsert = Database['public']['Tables']['blog_posts']['Insert'];
export type EmailCampaignInsert = Database['public']['Tables']['email_campaigns']['Insert'];
export type SiteConfigInsert = Database['public']['Tables']['site_config']['Insert'];

// Tipos para updates
export type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update'];
export type ServiceUpdate = Database['public']['Tables']['services']['Update'];
export type ResourceUpdate = Database['public']['Tables']['resources']['Update'];
export type TestimonialUpdate = Database['public']['Tables']['testimonials']['Update'];
export type PromotionUpdate = Database['public']['Tables']['promotions']['Update'];
export type FAQUpdate = Database['public']['Tables']['faqs']['Update'];
export type ClientUpdate = Database['public']['Tables']['clients']['Update'];
export type BlogPostUpdate = Database['public']['Tables']['blog_posts']['Update'];
export type SiteConfigUpdate = Database['public']['Tables']['site_config']['Update'];

// Tipos personalizados

export type Plan = 'esencial' | 'profesional' | 'premium';

export type AgendaType = 'calendly' | 'google' | 'external' | 'whatsapp' | 'stripe_only';

export type ServiceType = 'online' | 'presencial' | 'paquete' | 'producto';

export type ResourceType = 'pdf' | 'video' | 'ebook' | 'curso';

export type PurchaseStatus = 'completed' | 'pending' | 'failed' | 'refunded';

export type EmailCampaignStatus = 'draft' | 'sending' | 'sent' | 'failed';

// Certificación type
export interface Certification {
  name: string;
  institution: string;
  year: number;
}

// Educación type
export interface Education {
  degree: string;
  school: string;
  year: number;
}

// Social Links type
export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
}

// Estadísticas del dashboard
export interface DashboardStats {
  totalClients: number;
  totalRevenue: number;
  monthRevenue: number;
  totalServices: number;
  totalResources: number;
  recentPurchases: Purchase[];
}

// Formulario de contacto
export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

// Calculadora BMI
export interface BMIResult {
  bmi: number;
  category: string;
  recommendation: string;
}

// Calculadora de calorías
export interface CaloriesInput {
  gender: 'male' | 'female';
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
}

export interface CaloriesResult {
  maintenance: number;
  weightLoss: number;
  weightGain: number;
}

// Calculadora de agua
export interface WaterResult {
  liters: number;
  glasses: number;
  recommendation: string;
}

// Checkout data
export interface CheckoutData {
  itemType: 'service' | 'resource';
  itemId: string;
  successUrl: string;
  cancelUrl: string;
}

// Stripe webhook metadata
export interface StripeWebhookMetadata {
  tenant_id: string;
  item_type: 'service' | 'resource';
  item_id: string;
  item_name: string;
}

// Email template data
export interface EmailTemplateData {
  to: string;
  subject: string;
  content: string;
  from?: string;
}

// Error response
export interface ErrorResponse {
  error: string;
  details?: string;
}

// Success response
export interface SuccessResponse<T = unknown> {
  success: true;
  data?: T;
  message?: string;
}

// API Response type
export type APIResponse<T = unknown> = SuccessResponse<T> | ErrorResponse;
