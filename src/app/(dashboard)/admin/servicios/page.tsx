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
import { formatPrice } from '@/lib/utils';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { Service, ServiceInsert, ServiceUpdate } from '@/types';

interface ServiceFormData {
  name: string;
  description: string;
  price: string;
  duration_minutes: string;
  features: string;
  service_type: 'online' | 'presencial';
  agenda_type: 'whatsapp' | 'external';
  agenda_url: string;
  is_active: boolean;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<ServiceFormData>({
    name: '',
    description: '',
    price: '',
    duration_minutes: '',
    features: '',
    service_type: 'online',
    agenda_type: 'whatsapp',
    agenda_url: '',
    is_active: true,
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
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

      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás segura de eliminar este servicio?')) return;

    try {
      const supabase = createClient();
      const { error } = await supabase.from('services').delete().eq('id', id);

      if (error) throw error;

      setServices(services.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Error deleting service:', error);
      toast.error('Error al eliminar servicio');
    }
  };

  const toggleActive = async (service: Service) => {
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('services')
        .update({ is_active: !service.is_active })
        .eq('id', service.id);

      if (error) throw error;

      setServices(
        services.map((s) => (s.id === service.id ? { ...s, is_active: !s.is_active } : s))
      );
    } catch (error) {
      console.error('Error toggling service:', error);
    }
  };

  const openModal = (service?: Service) => {
    if (service) {
      setSelectedService(service);
      setFormData({
        name: service.name,
        description: service.description,
        price: (service.price / 100).toString(), // Convert cents to pesos
        duration_minutes: service.duration_minutes?.toString() || '',
        features: service.features?.join('\n') || '',
        service_type: (service.service_type as 'online' | 'presencial') || 'online',
        agenda_type: (service.agenda_type as 'whatsapp' | 'external') || 'whatsapp',
        agenda_url: service.agenda_url || '',
        is_active: service.is_active,
      });
    } else {
      setSelectedService(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        duration_minutes: '',
        features: '',
        service_type: 'online',
        agenda_type: 'whatsapp',
        agenda_url: '',
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedService(null);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.description || !formData.price) {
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

      const featuresArray = formData.features
        .split('\n')
        .map((f) => f.trim())
        .filter((f) => f.length > 0);

      const serviceData = {
        name: formData.name,
        description: formData.description,
        price: Math.round(parseFloat(formData.price) * 100), // Convert pesos to cents
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        features: featuresArray.length > 0 ? featuresArray : null,
        service_type: formData.service_type,
        agenda_type: formData.agenda_type,
        // Only save agenda_url if it's external type, for whatsapp it will be generated
        agenda_url: formData.agenda_type === 'external' ? formData.agenda_url : null,
        is_active: formData.is_active,
      };

      if (selectedService) {
        // Update existing service
        const { error } = await supabase
          .from('services')
          .update(serviceData as ServiceUpdate)
          .eq('id', selectedService.id);

        if (error) throw error;

        setServices(
          services.map((s) =>
            s.id === selectedService.id ? { ...s, ...serviceData } as Service : s
          )
        );
      } else {
        // Create new service
        const maxOrder = services.length > 0 ? Math.max(...services.map((s) => s.order_index)) : 0;
        const { data, error } = await supabase
          .from('services')
          .insert({
            ...serviceData,
            tenant_id: profile.tenant_id,
            order_index: maxOrder + 1,
          } as ServiceInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setServices([...services, data]);
      }

      closeModal();
      toast.success(selectedService ? 'Servicio actualizado correctamente' : 'Servicio creado correctamente');
    } catch (error) {
      console.error('Error saving service:', error);
      toast.error('Error al guardar servicio');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingScreen message="Cargando servicios..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-gray-900">Servicios</h1>
          <p className="text-gray-600 mt-1">Gestiona tus servicios y paquetes</p>
        </div>
        <Button rounded="full" onClick={() => openModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Servicio
        </Button>
      </div>

      {services.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 mb-4">
              Aún no tienes servicios creados
            </p>
            <Button rounded="full" onClick={() => openModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Crear mi Primer Servicio
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <Card key={service.id} className={!service.is_active ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-xl">{service.name}</CardTitle>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openModal(service)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(service.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                <p className="text-2xl font-bold text-accent-primary">
                  {formatPrice(service.price)}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{service.description}</p>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 capitalize">{service.service_type}</span>
                  <Button
                    size="sm"
                    variant={service.is_active ? 'default' : 'outline'}
                    onClick={() => toggleActive(service)}
                  >
                    {service.is_active ? 'Activo' : 'Inactivo'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Service */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedService ? 'Editar Servicio' : 'Nuevo Servicio'}
                </DialogTitle>
                <DialogDescription>
                  Completa los datos del servicio
                </DialogDescription>
              </div>
              <DialogClose onClose={closeModal} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nombre del servicio *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ej: Consulta Nutricional Online"
                />
              </div>

              <div>
                <Label htmlFor="description">Descripción *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe tu servicio..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Precio (MXN) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="1500.00"
                  />
                </div>

                <div>
                  <Label htmlFor="duration">Duración (minutos)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                    placeholder="60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="service_type">Tipo de servicio</Label>
                  <select
                    id="service_type"
                    value={formData.service_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        service_type: e.target.value as ServiceFormData['service_type'],
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    <option value="online">En Línea</option>
                    <option value="presencial">Presencial</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="agenda_type">Tipo de agenda</Label>
                  <select
                    id="agenda_type"
                    value={formData.agenda_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        agenda_type: e.target.value as ServiceFormData['agenda_type'],
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="external">Link externo</option>
                  </select>
                </div>
              </div>

              {formData.agenda_type === 'external' && (
                <div>
                  <Label htmlFor="agenda_url">URL de agenda *</Label>
                  <Input
                    id="agenda_url"
                    type="url"
                    value={formData.agenda_url}
                    onChange={(e) => setFormData({ ...formData, agenda_url: e.target.value })}
                    placeholder="https://calendly.com/tu-usuario"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ingresa el link a tu calendario externo (Calendly, Google Calendar, etc.)
                  </p>
                </div>
              )}

              {formData.agenda_type === 'whatsapp' && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700">
                    <strong>WhatsApp automático:</strong> Se usará el número de WhatsApp de tu perfil
                    para generar el enlace de contacto con un mensaje predeterminado.
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="features">
                  Características (una por línea)
                </Label>
                <Textarea
                  id="features"
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  placeholder="Plan personalizado&#10;Seguimiento 24/7&#10;Material descargable"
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
                  Servicio activo (visible en el sitio)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : selectedService ? 'Actualizar' : 'Crear Servicio'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
