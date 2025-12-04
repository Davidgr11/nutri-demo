import { Navbar } from '@/components/landing/Navbar';
import { createClient } from '@/lib/supabase/server';
import { getPublicProfile } from '@/lib/supabase/queries';
import { notFound } from 'next/navigation';
import { Calendar, ArrowLeft, Tag } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  const { data: post } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('slug', slug)
    .eq('is_published', true)
    .single();

  if (!post) {
    return {
      title: 'Post no encontrado',
    };
  }

  return {
    title: `${post.title} | Blog`,
    description: post.excerpt || post.title,
    openGraph: {
      title: post.title,
      description: post.excerpt || undefined,
      images: post.cover_image_url ? [post.cover_image_url] : undefined,
    },
  };
}

// Configuración dinámica para actualización en tiempo real
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const tenantId = process.env.CLIENT_TENANT_ID || 'demo-tenant-id';

  const [profile, postResult] = await Promise.all([
    getPublicProfile(supabase, tenantId),
    supabase
      .from('blog_posts')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('slug', slug)
      .eq('is_published', true)
      .single(),
  ]);

  if (postResult.error || !postResult.data) {
    notFound();
  }

  const post = postResult.data;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-pastel-lavender/30 to-pastel-mint/30">
      {/* Navigation */}
      <Navbar nutritionistName={profile?.full_name} plan={profile?.plan as any} />

      {/* Blog Post Content */}
      <article className="section-spacing pt-32">
        <div className="container-main max-w-4xl">
          {/* Back button */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-accent-primary hover:text-accent-secondary transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="font-medium">Volver al blog</span>
          </Link>

          {/* Cover Image */}
          {post.cover_image_url && (
            <div className="relative w-full h-[400px] rounded-2xl overflow-hidden mb-8 shadow-xl">
              <img
                src={post.cover_image_url}
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Post Header */}
          <div className="mb-8">
            {/* Category */}
            {post.category && (
              <div className="mb-4">
                <span className="inline-flex items-center gap-1 px-4 py-2 bg-accent-primary/10 text-accent-primary text-sm font-semibold rounded-full">
                  <Tag className="h-4 w-4" />
                  {post.category}
                </span>
              </div>
            )}

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
              {post.title}
            </h1>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="text-xl text-gray-600 mb-6">
                {post.excerpt}
              </p>
            )}

            {/* Date */}
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <Calendar className="h-4 w-4" />
              <time dateTime={post.published_at || post.created_at}>
                {formatDate(post.published_at || post.created_at)}
              </time>
            </div>
          </div>

          {/* Post Content */}
          <div className="prose prose-lg max-w-none">
            <div className="bg-white rounded-2xl shadow-md p-8 md:p-12">
              <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                {post.content}
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-br from-accent-primary to-accent-secondary text-white rounded-2xl p-8 md:p-12 text-center shadow-xl">
            <h2 className="text-2xl md:text-3xl font-heading font-bold mb-4">
              ¿Te gustó este artículo?
            </h2>
            <p className="text-lg mb-6 opacity-90">
              Agenda una consulta para recibir asesoría personalizada
            </p>
            {profile?.whatsapp_number ? (
              <a
                href={`https://wa.me/${profile.whatsapp_number}?text=Hola,%20leí%20tu%20artículo%20sobre%20"${encodeURIComponent(post.title)}"%20y%20me%20gustaría%20agendar%20una%20consulta.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
              >
                Contactar por WhatsApp
              </a>
            ) : profile?.agenda_url ? (
              <a
                href={profile.agenda_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
              >
                Agendar Consulta
              </a>
            ) : (
              <button className="bg-white text-accent-primary px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl">
                Agendar Consulta
              </button>
            )}
          </div>

          {/* Back to blog */}
          <div className="mt-12 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-accent-primary hover:text-accent-secondary transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Ver más artículos
            </Link>
          </div>
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-accent-primary to-accent-secondary text-white py-12 mt-16">
        <div className="container-main">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Column 1 */}
            <div>
              <h3 className="text-xl font-heading font-bold mb-4">{profile?.full_name || 'Mi Nutrióloga'}</h3>
              <p className="text-white/80 text-sm">
                {profile?.bio?.slice(0, 100) || 'Experta en nutrición personalizada comprometida con tu salud y bienestar.'}
                {profile?.bio && profile.bio.length > 100 && '...'}
              </p>
            </div>

            {/* Column 2 */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><a href="/" className="hover:text-white transition-colors">Inicio</a></li>
                <li><a href="/calculadoras" className="hover:text-white transition-colors">Calculadoras</a></li>
                <li><a href="/blog" className="hover:text-white transition-colors">Blog</a></li>
              </ul>
            </div>

            {/* Column 3 */}
            <div>
              <h4 className="text-lg font-semibold mb-4">Contacto</h4>
              <ul className="space-y-2 text-sm text-white/80">
                {profile?.phone && (
                  <li>
                    <a href={`tel:${profile.phone}`} className="hover:text-white transition-colors">
                      {profile.phone}
                    </a>
                  </li>
                )}
                {profile?.email && (
                  <li>
                    <a href={`mailto:${profile.email}`} className="hover:text-white transition-colors">
                      {profile.email}
                    </a>
                  </li>
                )}
                {profile?.office_address && (
                  <li className="text-white/80">{profile.office_address}</li>
                )}
              </ul>
            </div>
          </div>

          <div className="border-t border-white/20 pt-8 text-center">
            <p className="text-white/90">
              © {new Date().getFullYear()} {profile?.full_name || 'Todos los derechos reservados'}
            </p>
            <p className="text-sm text-white/70 mt-2">
              Creado con ❤️ por{' '}
              <a href="https://devri.com.mx" target="_blank" className="text-white hover:underline font-semibold">
                DEVRI
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
