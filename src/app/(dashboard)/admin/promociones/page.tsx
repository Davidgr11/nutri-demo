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
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { Promotion, PromotionInsert, PromotionUpdate } from '@/types';
import { PlanGuard } from '@/components/dashboard/PlanGuard';

const MAX_PROMOTIONS = 5;

interface PromotionFormData {
  title: string;
  description: string;
  discount_text: string;
  is_active: boolean;
}

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<PromotionFormData>({
    title: '',
    description: '',
    discount_text: '',
    is_active: true,
  });

  useEffect(() => {
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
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
        .from('promotions')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('created_at', { ascending: false });

      setPromotions(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar promociones');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      await supabase.from('promotions').delete().eq('id', id);
      setPromotions(promotions.filter((p) => p.id !== id));
      toast.success('Promoción eliminada correctamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al eliminar promoción');
    }
  };

  const openModal = (promotion?: Promotion) => {
    if (!promotion && promotions.length >= MAX_PROMOTIONS) {
      toast.error(`No puedes agregar más de ${MAX_PROMOTIONS} promociones`);
      return;
    }

    if (promotion) {
      setSelectedPromotion(promotion);
      setFormData({
        title: promotion.title,
        description: promotion.description,
        discount_text: promotion.discount_text || '',
        is_active: promotion.is_active,
      });
    } else {
      setSelectedPromotion(null);
      setFormData({
        title: '',
        description: '',
        discount_text: '',
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedPromotion(null);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.description || !formData.discount_text) {
      toast.error('Por favor completa todos los campos');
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

      const promotionData = {
        title: formData.title,
        description: formData.description,
        discount_text: formData.discount_text,
        is_active: formData.is_active,
      };

      if (selectedPromotion) {
        const { error } = await supabase
          .from('promotions')
          .update(promotionData as PromotionUpdate)
          .eq('id', selectedPromotion.id);

        if (error) throw error;

        setPromotions(
          promotions.map((p) =>
            p.id === selectedPromotion.id ? ({ ...p, ...promotionData } as Promotion) : p
          )
        );
        toast.success('Promoción actualizada correctamente');
      } else {
        const { data, error } = await supabase
          .from('promotions')
          .insert({
            ...promotionData,
            tenant_id: profile.tenant_id,
          } as PromotionInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setPromotions([data, ...promotions]);
        toast.success('Promoción creada correctamente');
      }

      closeModal();
    } catch (error) {
      console.error('Error saving promotion:', error);
      toast.error('Error al guardar promoción');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  const isAtMaxLimit = promotions.length >= MAX_PROMOTIONS;

  return (
    <PlanGuard feature="promociones">
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Promociones</h1>
          <p className="text-gray-600 mt-1">
            Crea ofertas especiales ({promotions.length}/{MAX_PROMOTIONS})
          </p>
        </div>
        <Button
          rounded="full"
          onClick={() => openModal()}
          disabled={isAtMaxLimit}
          title={isAtMaxLimit ? `Límite máximo de ${MAX_PROMOTIONS} promociones alcanzado` : undefined}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nueva Promoción
        </Button>
      </div>

      {promotions.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Tag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Aún no tienes promociones</p>
            <Button rounded="full" onClick={() => openModal()} disabled={isAtMaxLimit}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primera Promoción
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {promotions.map((promotion) => (
            <Card key={promotion.id} className={!promotion.is_active ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2 mb-2">{promotion.title}</CardTitle>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="bg-accent-primary/10 text-accent-primary px-3 py-1 rounded-full">
                        <span className="text-sm font-semibold">{promotion.discount_text}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openModal(promotion)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(promotion.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3 line-clamp-3">{promotion.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className={promotion.is_active ? 'text-green-600 font-medium' : 'text-gray-400'}>
                    {promotion.is_active ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Promotion */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedPromotion ? 'Editar Promoción' : 'Nueva Promoción'}
                </DialogTitle>
                <DialogDescription>Completa los datos de la promoción</DialogDescription>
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
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ej: Promoción de Primavera"
                />
              </div>

              <div>
                <Label htmlFor="discount_text">Descuento *</Label>
                <Input
                  id="discount_text"
                  value={formData.discount_text}
                  onChange={(e) => setFormData({ ...formData, discount_text: e.target.value })}
                  placeholder="Ej: 20% OFF o $500 de descuento"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Este texto se mostrará destacado en la tarjeta
                </p>
              </div>

              <div>
                <Label htmlFor="description">Descripción *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe los detalles de la promoción..."
                  rows={5}
                />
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
                  Activar (visible en página pública)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : selectedPromotion ? 'Actualizar' : 'Crear Promoción'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </PlanGuard>
  );
}
