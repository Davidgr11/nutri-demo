'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, BookOpen, Upload, X } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { BlogPost, BlogPostInsert, BlogPostUpdate } from '@/types';
import { PlanGuard } from '@/components/dashboard/PlanGuard';

const MAX_BLOG_POSTS = 15;

interface BlogPostFormData {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  cover_image_url: string;
  category: string;
  is_published: boolean;
}

export default function BlogPage() {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<BlogPostFormData>({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    cover_image_url: '',
    category: '',
    is_published: false,
  });

  useEffect(() => {
    loadBlogPosts();
  }, []);

  const loadBlogPosts = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single();
      if (!profile) return;

      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('created_at', { ascending: false });

      setBlogPosts(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar posts del blog');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar post?')) return;
    try {
      const supabase = createClient();
      await supabase.from('blog_posts').delete().eq('id', id);
      setBlogPosts(blogPosts.filter((p) => p.id !== id));
      toast.success('Post eliminado correctamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al eliminar post');
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona una imagen válida');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 2MB');
      return;
    }

    setImageFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.cover_image_url || null;

    setUploadingImage(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('blog-images')
        .upload(fileName, imageFile, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('blog-images').getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Error al subir imagen');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const generateSlug = (title: string): string => {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const openModal = (post?: BlogPost) => {
    if (!post && blogPosts.length >= MAX_BLOG_POSTS) {
      toast.error(`No puedes agregar más de ${MAX_BLOG_POSTS} posts`);
      return;
    }

    if (post) {
      setSelectedPost(post);
      setFormData({
        title: post.title,
        slug: post.slug,
        content: post.content,
        excerpt: post.excerpt || '',
        cover_image_url: post.cover_image_url || '',
        category: post.category || '',
        is_published: post.is_published,
      });
      setImagePreview(post.cover_image_url || '');
    } else {
      setSelectedPost(null);
      setFormData({
        title: '',
        slug: '',
        content: '',
        excerpt: '',
        cover_image_url: '',
        category: '',
        is_published: false,
      });
      setImagePreview('');
    }
    setImageFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedPost(null);
    setImageFile(null);
    setImagePreview('');
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, cover_image_url: '' });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.content) {
      toast.error('Por favor completa los campos obligatorios');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single();
      if (!profile) throw new Error('No profile found');

      const imageUrl = await uploadImage();
      const slug = formData.slug || generateSlug(formData.title);

      const postData = {
        title: formData.title,
        slug,
        content: formData.content,
        excerpt: formData.excerpt || null,
        cover_image_url: imageUrl,
        category: formData.category || null,
        is_published: formData.is_published,
        published_at: formData.is_published && !selectedPost?.is_published ? new Date().toISOString() : selectedPost?.published_at,
      };

      if (selectedPost) {
        const { error } = await supabase
          .from('blog_posts')
          .update(postData as BlogPostUpdate)
          .eq('id', selectedPost.id);

        if (error) throw error;

        setBlogPosts(
          blogPosts.map((p) =>
            p.id === selectedPost.id ? ({ ...p, ...postData } as BlogPost) : p
          )
        );
        toast.success('Post actualizado correctamente');
      } else {
        const { data, error } = await supabase
          .from('blog_posts')
          .insert({
            ...postData,
            tenant_id: profile.tenant_id,
          } as BlogPostInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setBlogPosts([data, ...blogPosts]);
        toast.success('Post creado correctamente');
      }

      closeModal();
    } catch (error) {
      console.error('Error saving post:', error);
      toast.error('Error al guardar post');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const isAtMaxLimit = blogPosts.length >= MAX_BLOG_POSTS;

  return (
    <PlanGuard feature="blog">
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Blog</h1>
          <p className="text-gray-600 mt-1">
            Gestiona tus posts del blog ({blogPosts.length}/{MAX_BLOG_POSTS})
          </p>
        </div>
        <Button
          rounded="full"
          onClick={() => openModal()}
          disabled={isAtMaxLimit}
          title={isAtMaxLimit ? `Límite máximo de ${MAX_BLOG_POSTS} posts alcanzado` : undefined}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Post
        </Button>
      </div>

      {blogPosts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Aún no tienes posts en el blog</p>
            <Button rounded="full" onClick={() => openModal()} disabled={isAtMaxLimit}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primer Post
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <Card key={post.id} className={!post.is_published ? 'opacity-60' : ''}>
              <CardHeader>
                {post.cover_image_url && (
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2">{post.title}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openModal(post)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(post.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {post.excerpt && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{post.excerpt}</p>
                )}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{post.category || 'Sin categoría'}</span>
                  <span className={post.is_published ? 'text-green-600' : 'text-gray-400'}>
                    {post.is_published ? 'Publicado' : 'Borrador'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Post */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedPost ? 'Editar Post' : 'Nuevo Post'}
                </DialogTitle>
                <DialogDescription>Completa los datos del post</DialogDescription>
              </div>
              <DialogClose onClose={closeModal} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setFormData({
                      ...formData,
                      title,
                      slug: generateSlug(title),
                    });
                  }}
                  placeholder="Título del post"
                />
              </div>

              <div>
                <Label htmlFor="slug">Slug (URL amigable)</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="titulo-del-post"
                />
              </div>

              <div>
                <Label htmlFor="excerpt">Extracto (resumen corto)</Label>
                <Textarea
                  id="excerpt"
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Breve resumen del post..."
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="content">Contenido *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Escribe el contenido completo del post..."
                  rows={10}
                />
              </div>

              <div>
                <Label htmlFor="category">Categoría</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="Nutrición, Salud, Recetas..."
                />
              </div>

              {/* Image Upload */}
              <div>
                <Label>Imagen de portada (opcional)</Label>
                {imagePreview ? (
                  <div className="mt-2 relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-2">
                    <Label htmlFor="image-upload" className="cursor-pointer">
                      <div className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-accent-primary transition-colors">
                        <Upload className="h-4 w-4" />
                        <span className="text-sm text-gray-600">
                          {uploadingImage ? 'Subiendo...' : 'Seleccionar imagen'}
                        </span>
                      </div>
                    </Label>
                    <Input
                      id="image-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageSelect}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                    <p className="text-xs text-gray-500 mt-1">JPG, PNG o WEBP. Max 2MB</p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_published"
                  checked={formData.is_published}
                  onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                  className="w-4 h-4 text-accent-primary rounded focus:ring-accent-primary"
                />
                <Label htmlFor="is_published" className="cursor-pointer">
                  Publicar (visible en el blog)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving || uploadingImage}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || uploadingImage}>
              {saving ? 'Guardando...' : selectedPost ? 'Actualizar' : 'Crear Post'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </PlanGuard>
  );
}
