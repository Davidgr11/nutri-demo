'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Mail, Plus, Send, Users, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { EmailCampaign } from '@/types';
import { PlanGuard } from '@/components/dashboard/PlanGuard';

export default function EmailMarketingPage() {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [clientsCount, setClientsCount] = useState(0);

  // Form data
  const [formData, setFormData] = useState({
    campaignTitle: '',
    campaignDescription: '',
    ctaText: '',
    ctaLink: '',
  });

  useEffect(() => {
    loadCampaigns();
    loadClientsCount();
  }, []);

  const loadCampaigns = async () => {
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
        .from('email_campaigns')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('sent_at', { ascending: false });

      setCampaigns(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar campañas');
    } finally {
      setLoading(false);
    }
  };

  const loadClientsCount = async () => {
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

      const { data, count } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', profile.tenant_id);

      setClientsCount(count || 0);
    } catch (error) {
      console.error('Error loading clients count:', error);
    }
  };

  const handleSubmit = async () => {
    if (
      !formData.campaignTitle ||
      !formData.campaignDescription ||
      !formData.ctaText ||
      !formData.ctaLink
    ) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    // Validar URL
    try {
      new URL(formData.ctaLink);
    } catch {
      toast.error('Por favor ingresa una URL válida para el botón');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/email/send-campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`Campaña enviada exitosamente a ${data.sent} clientes`);
        setModalOpen(false);
        setFormData({
          campaignTitle: '',
          campaignDescription: '',
          ctaText: '',
          ctaLink: '',
        });
        loadCampaigns();
      } else {
        toast.error(data.error || 'Error al enviar campaña');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al enviar campaña');
    } finally {
      setSending(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (loading) return <LoadingScreen />;

  return (
    <PlanGuard feature="email-marketing">
      <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Email Marketing</h1>
          <p className="text-gray-600 mt-1">Envía campañas a tus {clientsCount} clientes</p>
        </div>
        <Button
          rounded="full"
          onClick={() => setModalOpen(true)}
          disabled={clientsCount === 0}
        >
          <Plus className="h-4 w-4 mr-2" />
          Nueva Campaña
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Mail className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Campañas Enviadas</p>
                <p className="text-2xl font-bold">{campaigns.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Clientes</p>
                <p className="text-2xl font-bold">{clientsCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Send className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Emails Enviados</p>
                <p className="text-2xl font-bold">
                  {campaigns.reduce((sum, c) => sum + (c.sent_count || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Campaigns List */}
      {campaigns.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Mail className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">Aún no has enviado campañas</p>
            <p className="text-sm text-gray-400">
              Crea tu primera campaña de email marketing para tus clientes
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <h2 className="text-xl font-heading font-semibold">Historial de Campañas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <Card key={campaign.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-2">{campaign.subject}</CardTitle>
                    {campaign.status === 'sent' ? (
                      <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {campaign.content}
                  </p>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      {campaign.sent_at ? formatDate(campaign.sent_at) : 'No enviada'}
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="h-4 w-4" />
                      {campaign.sent_count} enviados
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modal for Create Campaign */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>Nueva Campaña de Email</DialogTitle>
                <DialogDescription>
                  Se enviará a todos tus clientes ({clientsCount})
                </DialogDescription>
              </div>
              <DialogClose onClose={() => setModalOpen(false)} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="campaignTitle">Título del Email *</Label>
                <Input
                  id="campaignTitle"
                  value={formData.campaignTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, campaignTitle: e.target.value })
                  }
                  placeholder="Ej: ¡Nueva Guía de Alimentación Saludable!"
                />
              </div>

              <div>
                <Label htmlFor="campaignDescription">Mensaje *</Label>
                <Textarea
                  id="campaignDescription"
                  value={formData.campaignDescription}
                  onChange={(e) =>
                    setFormData({ ...formData, campaignDescription: e.target.value })
                  }
                  placeholder="Escribe el mensaje de tu campaña..."
                  rows={5}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Este será el contenido principal del email
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ctaText">Texto del Botón *</Label>
                  <Input
                    id="ctaText"
                    value={formData.ctaText}
                    onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
                    placeholder="Ej: Ver Guía"
                  />
                </div>

                <div>
                  <Label htmlFor="ctaLink">Link del Botón *</Label>
                  <Input
                    id="ctaLink"
                    type="url"
                    value={formData.ctaLink}
                    onChange={(e) => setFormData({ ...formData, ctaLink: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Vista Previa:</strong> El email incluirá tu nombre, el título, el
                  mensaje y un botón con el link que configures.
                </p>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={sending}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={sending}>
              {sending ? (
                <>
                  <Send className="h-4 w-4 mr-2 animate-pulse" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Enviar Campaña
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
    </PlanGuard>
  );
}
