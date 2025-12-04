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
import { formatPriceMXN } from '@/lib/utils';
import { Plus, Pencil, Trash2, Download, Upload, X } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { Resource, ResourceInsert, ResourceUpdate } from '@/types';
import { PlanGuard } from '@/components/dashboard/PlanGuard';

const MAX_RESOURCES = 15;

interface ResourceFormData {
  title: string;
  description: string;
  price: string;
  resource_url: string;
  thumbnail_url: string;
  resource_type: 'archivo' | 'audio' | 'video' | 'imagen';
  is_active: boolean;
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [formData, setFormData] = useState<ResourceFormData>({
    title: '',
    description: '',
    price: '',
    resource_url: '',
    thumbnail_url: '',
    resource_type: 'archivo',
    is_active: true,
  });

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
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
        .from('resources')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('order_index', { ascending: true });

      setResources(data || []);
    } catch (error) {
      console.error('Error loading resources:', error);
      toast.error('Error al cargar recursos');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      const { error } = await supabase.from('resources').delete().eq('id', id);

      if (error) throw error;

      setResources(resources.filter((r) => r.id !== id));
      toast.success('Recurso eliminado correctamente');
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast.error('Error al eliminar recurso');
    }
  };

  const toggleActive = async (resource: Resource) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('resources')
        .update({ is_active: !resource.is_active })
        .eq('id', resource.id);

      if (error) throw error;

      setResources(
        resources.map((r) => (r.id === resource.id ? { ...r, is_active: !r.is_active } : r))
      );
      toast.success(`Recurso ${!resource.is_active ? 'activado' : 'desactivado'}`);
    } catch (error) {
      console.error('Error toggling resource:', error);
      toast.error('Error al actualizar recurso');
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
    if (!imageFile) return formData.thumbnail_url || null;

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
        .from('resource-thumbnails')
        .upload(fileName, imageFile, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from('resource-thumbnails').getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Error al subir imagen');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, thumbnail_url: '' });
  };

  const openModal = (resource?: Resource) => {
    if (!resource && resources.length >= MAX_RESOURCES) {
      toast.error(`No puedes agregar más de ${MAX_RESOURCES} recursos`);
      return;
    }

    if (resource) {
      setSelectedResource(resource);
      setFormData({
        title: resource.title,
        description: resource.description,
        price: resource.price.toString(),
        resource_url: resource.resource_url,
        thumbnail_url: resource.thumbnail_url || '',
        resource_type: (resource.resource_type as ResourceFormData['resource_type']) || 'archivo',
        is_active: resource.is_active,
      });
      setImagePreview(resource.thumbnail_url || '');
    } else {
      setSelectedResource(null);
      setFormData({
        title: '',
        description: '',
        price: '',
        resource_url: '',
        thumbnail_url: '',
        resource_type: 'archivo',
        is_active: true,
      });
      setImagePreview('');
    }
    setImageFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedResource(null);
    setImageFile(null);
    setImagePreview('');
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description || !formData.resource_url) {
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

      const resourceData = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price) || 0,
        resource_url: formData.resource_url,
        thumbnail_url: imageUrl,
        resource_type: formData.resource_type,
        is_active: formData.is_active,
      };

      if (selectedResource) {
        const { error } = await supabase
          .from('resources')
          .update(resourceData as ResourceUpdate)
          .eq('id', selectedResource.id);

        if (error) throw error;

        setResources(
          resources.map((r) =>
            r.id === selectedResource.id ? { ...r, ...resourceData } as Resource : r
          )
        );
        toast.success('Recurso actualizado correctamente');
      } else {
        const maxOrder = resources.length > 0 ? Math.max(...resources.map((r) => r.order_index)) : 0;
        const { data, error } = await supabase
          .from('resources')
          .insert({
            ...resourceData,
            tenant_id: profile.tenant_id,
            order_index: maxOrder + 1,
            downloads_count: 0,
          } as ResourceInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setResources([...resources, data]);
        toast.success('Recurso creado correctamente');
      }

      closeModal();
    } catch (error) {
      console.error('Error saving resource:', error);
      toast.error('Error al guardar recurso');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Cargando recursos..." />;
  }

  const isAtMaxLimit = resources.length >= MAX_RESOURCES;

  return (
    <PlanGuard feature="recursos">
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">Recursos</h1>
          <p className="text-gray-600 mt-1">
            Gestiona tus recursos descargables ({resources.length}/{MAX_RESOURCES})
          </p>
        </div>
        <Button
          rounded="full"
          onClick={() => openModal()}
          disabled={isAtMaxLimit}
          title={isAtMaxLimit ? `Límite máximo de ${MAX_RESOURCES} recursos alcanzado` : undefined}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Recurso
        </Button>
      </div>

      {resources.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Download className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Aún no tienes recursos creados</p>
            <Button rounded="full" onClick={() => openModal()} disabled={isAtMaxLimit}>
              <Plus className="h-4 w-4 mr-2" />
              Crear mi Primer Recurso
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <Card key={resource.id} className={!resource.is_active ? 'opacity-60' : ''}>
              <CardHeader className="pb-3">
                {/* Thumbnail Image - Pequeña */}
                {resource.thumbnail_url && (
                  <div className="relative h-32 overflow-hidden rounded-lg mb-3">
                    <img
                      src={resource.thumbnail_url}
                      alt={resource.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => openModal(resource)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(resource.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* Precio */}
                <p className="text-2xl font-bold text-accent-primary">
                  {resource.price === 0 ? 'GRATIS' : formatPriceMXN(resource.price)}
                </p>

                {/* Tipo y Descargas */}
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span className="capitalize">{resource.resource_type}</span>
                  <span>{resource.downloads_count} descargas</span>
                </div>

                {/* Botón de estado */}
                <Button
                  size="sm"
                  variant={resource.is_active ? 'default' : 'outline'}
                  className="w-full"
                  onClick={() => toggleActive(resource)}
                >
                  {resource.is_active ? 'Activo' : 'Inactivo'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Resource */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedResource ? 'Editar Recurso' : 'Nuevo Recurso'}
                </DialogTitle>
                <DialogDescription>
                  Completa los datos del recurso descargable
                </DialogDescription>
              </div>
              <DialogClose onClose={closeModal} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Título del recurso *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Guía de Alimentación Saludable"
                />
              </div>

              <div>
                <Label htmlFor="description">Descripción *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe tu recurso..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Precio en MXN</Label>
                  <Input
                    id="price"
                    type="number"
                    step="1"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0 para gratis"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ejemplo: 199 o 1700 (pesos, sin decimales)
                  </p>
                </div>

                <div>
                  <Label htmlFor="resource_type">Tipo de recurso</Label>
                  <select
                    id="resource_type"
                    value={formData.resource_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        resource_type: e.target.value as ResourceFormData['resource_type'],
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    <option value="archivo">Archivo</option>
                    <option value="audio">Audio</option>
                    <option value="video">Video</option>
                    <option value="imagen">Imagen</option>
                  </select>
                </div>
              </div>

              <div>
                <Label htmlFor="resource_url">URL del recurso *</Label>
                <Input
                  id="resource_url"
                  type="url"
                  value={formData.resource_url}
                  onChange={(e) => setFormData({ ...formData, resource_url: e.target.value })}
                  placeholder="https://drive.google.com/file/..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Link de descarga (Google Drive, Dropbox, etc.)
                </p>
              </div>

              {/* Image Upload */}
              <div>
                <Label>Imagen del recurso (opcional)</Label>
                {imagePreview ? (
                  <div className="relative mt-2">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="mt-2 flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                    <Upload className="h-8 w-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-500">Click para subir imagen</p>
                    <p className="text-xs text-gray-400">PNG, JPG, WEBP (máx. 2MB)</p>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageSelect}
                    />
                  </label>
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
                  Recurso activo (visible en el sitio)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving || uploadingImage}>
              {saving || uploadingImage ? 'Guardando...' : selectedResource ? 'Actualizar' : 'Crear Recurso'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </PlanGuard>
  );
}
