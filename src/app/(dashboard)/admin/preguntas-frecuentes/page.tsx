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
import { Plus, Pencil, Trash2, HelpCircle } from 'lucide-react';
import { LoadingScreen } from '@/components/ui/loading';
import { toast } from 'sonner';
import type { FAQ, FAQInsert, FAQUpdate } from '@/types';

interface FAQFormData {
  question: string;
  answer: string;
  is_active: boolean;
}

export default function PreguntasFrecuentesPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<FAQFormData>({
    question: '',
    answer: '',
    is_active: true,
  });

  useEffect(() => {
    loadFAQs();
  }, []);

  const loadFAQs = async () => {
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
        .from('faqs')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('order_index', { ascending: true });

      setFaqs(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar preguntas frecuentes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient();
      await supabase.from('faqs').delete().eq('id', id);
      setFaqs(faqs.filter((f) => f.id !== id));
      toast.success('Pregunta eliminada correctamente');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al eliminar pregunta');
    }
  };

  const openModal = (faq?: FAQ) => {
    if (faq) {
      setSelectedFAQ(faq);
      setFormData({
        question: faq.question,
        answer: faq.answer,
        is_active: faq.is_active,
      });
    } else {
      setSelectedFAQ(null);
      setFormData({
        question: '',
        answer: '',
        is_active: true,
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedFAQ(null);
  };

  const handleSave = async () => {
    if (!formData.question || !formData.answer) {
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

      const faqData = {
        question: formData.question,
        answer: formData.answer,
        is_active: formData.is_active,
      };

      if (selectedFAQ) {
        const { error } = await supabase
          .from('faqs')
          .update(faqData as FAQUpdate)
          .eq('id', selectedFAQ.id);

        if (error) throw error;

        setFaqs(
          faqs.map((f) =>
            f.id === selectedFAQ.id ? ({ ...f, ...faqData } as FAQ) : f
          )
        );
        toast.success('Pregunta actualizada correctamente');
      } else {
        const { data, error } = await supabase
          .from('faqs')
          .insert({
            ...faqData,
            tenant_id: profile.tenant_id,
            order_index: faqs.length,
          } as FAQInsert)
          .select()
          .single();

        if (error) throw error;
        if (data) setFaqs([...faqs, data]);
        toast.success('Pregunta creada correctamente');
      }

      closeModal();
    } catch (error) {
      console.error('Error saving FAQ:', error);
      toast.error('Error al guardar pregunta');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold">Preguntas Frecuentes</h1>
          <p className="text-gray-600 mt-1">
            Responde las dudas más comunes de tus clientes ({faqs.length} preguntas)
          </p>
        </div>
        <Button rounded="full" onClick={() => openModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Pregunta
        </Button>
      </div>

      {faqs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <HelpCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Aún no tienes preguntas frecuentes</p>
            <Button rounded="full" onClick={() => openModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Primera Pregunta
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card key={faq.id} className={!faq.is_active ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      <span className="text-accent-primary font-bold text-lg flex-shrink-0">
                        {index + 1}.
                      </span>
                      <CardTitle className="text-lg">{faq.question}</CardTitle>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => openModal(faq)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => handleDelete(faq.id)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 pl-7">{faq.answer}</p>
                <div className="flex items-center justify-end mt-4 text-xs">
                  <span className={faq.is_active ? 'text-green-600 font-medium' : 'text-gray-400'}>
                    {faq.is_active ? 'Activa' : 'Inactiva'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal for Create/Edit FAQ */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle>
                  {selectedFAQ ? 'Editar Pregunta' : 'Nueva Pregunta'}
                </DialogTitle>
                <DialogDescription>Completa la pregunta y su respuesta</DialogDescription>
              </div>
              <DialogClose onClose={closeModal} />
            </div>
          </DialogHeader>

          <DialogBody>
            <div className="space-y-4">
              <div>
                <Label htmlFor="question">Pregunta *</Label>
                <Input
                  id="question"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Ej: ¿Cuánto tiempo dura una consulta?"
                />
              </div>

              <div>
                <Label htmlFor="answer">Respuesta *</Label>
                <Textarea
                  id="answer"
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  placeholder="Escribe la respuesta detallada..."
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
                  Activar (visible en página principal)
                </Label>
              </div>
            </div>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : selectedFAQ ? 'Actualizar' : 'Crear Pregunta'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
