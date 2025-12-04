/**
 * Database Types
 *
 * NOTA: Este archivo debería ser generado automáticamente desde Supabase usando:
 * npx supabase gen types typescript --project-id <project-id> > src/types/database.types.ts
 *
 * Por ahora, incluye los types básicos manualmente hasta que se configure Supabase
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          tenant_id: string;
          full_name: string;
          email: string;
          phone: string | null;
          bio: string | null;
          profile_image_url: string | null;
          specialties: string[] | null;
          certifications: Json | null;
          education: Json | null;
          treatments: string[] | null;
          office_address: string | null;
          office_maps_url: string | null;
          target_audience: string[] | null;
          professional_license: string | null;
          social_links: Json | null;
          whatsapp_number: string | null;
          plan: 'esencial' | 'profesional' | 'premium';
          agenda_type: 'calendly' | 'google' | 'external' | 'whatsapp' | null;
          agenda_url: string | null;
          quote: string | null;
          stat_1_label: string | null;
          stat_1_value: number | null;
          stat_2_label: string | null;
          stat_2_value: number | null;
          stat_3_label: string | null;
          stat_3_value: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['user_profiles']['Insert']>;
      };
      services: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          description: string;
          price: number;
          duration_minutes: number | null;
          features: string[] | null;
          service_type: 'online' | 'presencial' | 'paquete' | 'producto' | null;
          agenda_type: 'calendly' | 'google' | 'external' | 'whatsapp' | 'stripe_only' | null;
          agenda_url: string | null;
          is_active: boolean;
          order_index: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
      };
      resources: {
        Row: {
          id: string;
          tenant_id: string;
          title: string;
          description: string;
          price: number;
          thumbnail_url: string | null;
          resource_url: string;
          resource_type: 'pdf' | 'video' | 'ebook' | 'curso' | null;
          is_active: boolean;
          downloads_count: number;
          order_index: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['resources']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['resources']['Insert']>;
      };
      testimonials: {
        Row: {
          id: string;
          tenant_id: string;
          client_name: string;
          quote: string;
          rating: number | null;
          image_url: string | null;
          is_active: boolean;
          order_index: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['testimonials']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['testimonials']['Insert']>;
      };
      promotions: {
        Row: {
          id: string;
          tenant_id: string;
          title: string;
          description: string;
          discount_text: string | null;
          start_date: string | null;
          end_date: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['promotions']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['promotions']['Insert']>;
      };
      faqs: {
        Row: {
          id: string;
          tenant_id: string;
          question: string;
          answer: string;
          is_active: boolean;
          order_index: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['faqs']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['faqs']['Insert']>;
      };
      clients: {
        Row: {
          id: string;
          tenant_id: string;
          email: string;
          name: string | null;
          phone: string | null;
          notes: string | null;
          source: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['clients']['Insert']>;
      };
      purchases: {
        Row: {
          id: string;
          tenant_id: string;
          client_id: string;
          item_type: 'service' | 'resource';
          item_id: string;
          item_name: string;
          amount: number;
          stripe_payment_id: string | null;
          stripe_checkout_id: string | null;
          status: 'completed' | 'pending' | 'failed' | 'refunded';
          metadata: Json | null;
          purchased_at: string;
        };
        Insert: Omit<Database['public']['Tables']['purchases']['Row'], 'id' | 'purchased_at'>;
        Update: Partial<Database['public']['Tables']['purchases']['Insert']>;
      };
      blog_posts: {
        Row: {
          id: string;
          tenant_id: string;
          title: string;
          slug: string;
          content: string;
          excerpt: string | null;
          cover_image_url: string | null;
          category: string | null;
          is_published: boolean;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['blog_posts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['blog_posts']['Insert']>;
      };
      email_campaigns: {
        Row: {
          id: string;
          tenant_id: string;
          subject: string;
          content: string;
          recipient_filter: string | null;
          sent_count: number;
          status: 'draft' | 'sending' | 'sent' | 'failed';
          sent_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['email_campaigns']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['email_campaigns']['Insert']>;
      };
      site_config: {
        Row: {
          tenant_id: string;
          hero_title: string | null;
          hero_subtitle: string | null;
          hero_image_url: string | null;
          about_title: string | null;
          about_content: string | null;
          google_analytics_id: string | null;
          meta_title: string | null;
          meta_description: string | null;
          custom_css: string | null;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['site_config']['Row'], 'updated_at'>;
        Update: Partial<Database['public']['Tables']['site_config']['Insert']>;
      };
      activity_log: {
        Row: {
          id: string;
          tenant_id: string | null;
          user_id: string | null;
          action: string;
          description: string | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['activity_log']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['activity_log']['Insert']>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_my_tenant_id: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
    Enums: Record<string, never>;
  };
}
