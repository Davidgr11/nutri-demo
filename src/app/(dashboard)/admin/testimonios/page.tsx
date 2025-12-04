'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { Plus, Pencil, Trash2, Star, Upload, X } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { Testimonial, TestimonialInsert, TestimonialUpdate } from '@/types';

const MAX_TESTIMONIALS = 10;

interface TestimonialFormData {
  client_name: string;
  quote: string;
  rating: string;
  image_url: string;
  is_active: boolean;
}

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<TestimonialFormData>({
    client_name: '',
    quote: '',
    rating: '5',
    image_url: '',
    is_active: true,
  });

  useEffect(() => {
    loadTestimonials();
  }, []);

  const loadTestimonials = async () => {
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
        .from('testimonials')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('order_index', { ascending: true });

      setTestimonials(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar testimonios');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar testimonio?')) return;
    try {
      const supabase = createClient();
      await supabase.from('testimonials').delete().eq('id', id);
      setTestimonials(testimonials.filter((t) => t.id !== id));
      toast.success('Testimonio eliminado correctamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al eliminar testimonio');
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor selecciona una imagen válida');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('La imagen debe ser menor a 2MB');
      return;
    }

    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.image_url || null;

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
        .from('client-images')
        .upload(fileName, imageFile, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('client-images').getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Error al subir imagen');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const openModal = (testimonial?: Testimonial) => {
    // Check limit when creating new testimonial
    if (!testimonial && testimonials.length >= MAX_TESTIMONIALS) {
      toast.error(`No puedes agregar más de ${MAX_TESTIMONIALS} testimonios`);
      return;
    }

    if (testimonial) {
      setSelectedTestimonial(testimonial);
      setFormData({
        client_name: testimonial.client_name,
        quote: testimonial.quote,
        rating: testimonial.rating?.toString() || '5',
        image_url: testimonial.image_url || '',
        is_active: testimonial.is_active,
      });
      setImagePreview(testimonial.image_url || '');
    } else {
      setSelectedTestimonial(null);
      setFormData({
        client_name: '',
        quote: '',
        rating: '5',
        image_url: '',
        is_active: true,
      });
      setImagePreview('');
    }
    setImageFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedTestimonial(null);
    setImageFile(null);
    setImagePreview('');
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, image_url: '' });
  };

  const handleSave = async () => {
    if (!formData.client_name || !formData.quote) {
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

      // Upload image if there's a new one
      const imageUrl = await uploadImage();

      const testimonialData = {
        client_name: formData.client_name,
        quote: formData.quote,
        rating: parseInt(formData.rating) || 5,
        image_url: imageUrl,
        is_active: formData.is_active,
      };

      if (selectedTestimonial) {
        const { error } = await supabase
          .from('testimonials')
          .update(testimonialData as TestimonialUpdate)
          .eq('id', selectedTestimonial.id);

        if (error) throw error;

        setTestimonials(
          testimonials.map((t) =>
            t.id === selectedTestimonial.id ? ({ ...t, ...testimonialData } as Testimonial) : t
          )
        );
        toast.success('Testimonio actualizado correctamente');
      } else {
        const maxOrder = testimonials.length > 0 ? Math.max(...testimonials.map((t) => t.order_index)) : 0;
        const { data, error } = await supabase
          .from('testimonials')
          .insert({
            ...testimonialData,
            tenant_id: profile.tenant_id,
            order_index: maxOrder + 1,
          } as TestimonialInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setTestimonials([...testimonials, data]);
        toast.success('Testimonio creado correctamente');
      }

      closeModal();
    } catch (error) {
      console.error('Error saving testimonial:', error);
      toast.error('Error al guardar testimonio');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const isAtMaxLimit = testimonials.length >= MAX_TESTIMONIALS;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Testimonios</h1>
          <p className="text-gray-600 mt-1">
            Gestiona las reseñas de tus clientes ({testimonials.length}/{MAX_TESTIMONIALS})
          </p>
        </div>
        <Button
          rounded="full"
          onClick={() => openModal()}
          disabled={isAtMaxLimit}
          title={isAtMaxLimit ? `Límite máximo de ${MAX_TESTIMONIALS} testimonios alcanzado` : undefined}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Testimonio
        </Button>
      </div>

      {testimonials.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Aún no tienes testimonios</p>
            <Button rounded="full" onClick={() => openModal()} disabled={isAtMaxLimit}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primer Testimonio
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <Card key={t.id} className={!t.is_active ? 'opacity-60' : ''}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  {t.image_url && (
                    <img
                      src={t.image_url}
                      alt={t.client_name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex gap-1">
                        {[...Array(t.rating || 5)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Button size="icon" variant="ghost" onClick={() => openModal(t)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(t.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-2 italic text-sm">&ldquo;{t.quote}&rdquo;</p>
                    <p className="font-semibold text-sm">{t.client_name}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Testimonial */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedTestimonial ? 'Editar Testimonio' : 'Nuevo Testimonio'}
                </DialogTitle>
                <DialogDescription>Agrega la reseña de tu cliente</DialogDescription>
              </div>
              <DialogClose onClose={closeModal} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="client_name">Nombre del cliente *</Label>
                <Input
                  id="client_name"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  placeholder="Ej: María García"
                />
              </div>

              <div>
                <Label htmlFor="quote">Testimonio *</Label>
                <Textarea
                  id="quote"
                  value={formData.quote}
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  placeholder="Escribe el testimonio completo..."
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="rating">Calificación (estrellas)</Label>
                <select
                  id="rating"
                  value={formData.rating}
                  onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary"
                >
                  <option value="5">5 estrellas</option>
                  <option value="4">4 estrellas</option>
                  <option value="3">3 estrellas</option>
                  <option value="2">2 estrellas</option>
                  <option value="1">1 estrella</option>
                </select>
              </div>

              {/* Image Upload */}
              <div>
                <Label>Foto del cliente (opcional)</Label>
                {imagePreview ? (
                  <div className="mt-2 relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-32 h-32 rounded-full object-cover border-2 border-gray-200"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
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
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-accent-primary rounded focus:ring-accent-primary"
                />
                <Label htmlFor="is_active" className="cursor-pointer">
                  Testimonio activo (visible en el sitio)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving || uploadingImage}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || uploadingImage}>
              {saving ? 'Guardando...' : selectedTestimonial ? 'Actualizar' : 'Crear Testimonio'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
