'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Check, ChevronDown, ChevronUp, Clock, Calendar } from 'lucide-react';
import type { Service, UserProfile } from '@/types';

interface ServicesProps {
  services: Service[];
  profile: UserProfile | null;
}

type ServiceFilter = 'online' | 'presencial';

export function Services({ services, profile }: ServicesProps) {
  const [selectedFilter, setSelectedFilter] = useState<ServiceFilter>('online');
  const [expandedServices, setExpandedServices] = useState<Set<string>>(new Set());

  if (!services || services.length === 0) {
    return null;
  }

  const filteredServices = services.filter((service) => {
    return service.service_type === selectedFilter;
  });

  const toggleExpanded = (serviceId: string) => {
    const newExpanded = new Set(expandedServices);
    if (newExpanded.has(serviceId)) {
      newExpanded.delete(serviceId);
    } else {
      newExpanded.add(serviceId);
    }
    setExpandedServices(newExpanded);
  };

  const getAgendaUrl = (service: Service): string => {
    // If agenda_type is whatsapp, generate the WhatsApp link
    if (service.agenda_type === 'whatsapp' && profile?.whatsapp_number) {
      // Clean the phone number (remove spaces, dashes, etc.)
      const cleanPhone = profile.whatsapp_number.replace(/[\s-]/g, '');
      // Create the message
      const message = encodeURIComponent(
        `Hola! Me interesa información para agendar el servicio "${service.name}"`
      );
      return `https://wa.me/${cleanPhone}?text=${message}`;
    }

    // If agenda_type is external, use the stored URL
    if (service.agenda_type === 'external' && service.agenda_url) {
      return service.agenda_url;
    }

    // Fallback to profile whatsapp if available
    if (profile?.whatsapp_number) {
      const cleanPhone = profile.whatsapp_number.replace(/[\s-]/g, '');
      const message = encodeURIComponent('Hola! Me gustaría agendar una consulta');
      return `https://wa.me/${cleanPhone}?text=${message}`;
    }

    // Last resort fallback
    return '#';
  };

  return (
    <section id="servicios" className="section-spacing bg-gradient-to-br from-pastel-lavender/40 to-pastel-mint/40">
      <div className="container-main">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
            Mis Servicios
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Elige el servicio que mejor se adapte a tus necesidades y objetivos
          </p>
        </motion.div>

        {/* Filter Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center mb-12"
        >
          <div className="inline-flex bg-white rounded-full p-2 shadow-lg border border-gray-200">
            <button
              onClick={() => setSelectedFilter('online')}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                selectedFilter === 'online'
                  ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              En Línea
            </button>
            <button
              onClick={() => setSelectedFilter('presencial')}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                selectedFilter === 'presencial'
                  ? 'bg-gradient-to-r from-accent-primary to-accent-secondary text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Presencial
            </button>
          </div>
        </motion.div>

        {/* Services Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedFilter}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredServices.map((service, index) => {
              const isExpanded = expandedServices.has(service.id);
              const agendaUrl = getAgendaUrl(service);

              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="card-hover h-full flex flex-col relative overflow-hidden">
                    {/* Service Type Badge */}
                    <div className="absolute top-4 right-4 z-10">
                      <div className="bg-accent-primary/10 text-accent-primary px-3 py-1 rounded-full text-xs font-semibold">
                        {service.service_type === 'online' ? 'En Línea' : 'Presencial'}
                      </div>
                    </div>

                    <CardHeader className="pb-4">
                      <CardTitle className="text-xl pr-24 mb-2">{service.name}</CardTitle>

                      {/* Price and Duration */}
                      <div className="flex items-end gap-2 mb-2">
                        <span className="text-3xl font-bold text-accent-primary">
                          {formatPrice(service.price)}
                        </span>
                        <span className="text-gray-500 text-sm pb-1">MXN</span>
                      </div>

                      {service.duration_minutes && (
                        <div className="flex items-center gap-1 text-gray-600 text-sm">
                          <Clock className="h-4 w-4" />
                          <span>{service.duration_minutes} minutos</span>
                        </div>
                      )}
                    </CardHeader>

                    <CardContent className="flex-1 flex flex-col pt-0">
                      {/* Description - Truncated or Full */}
                      <div className="mb-4">
                        <p
                          className={`text-sm text-gray-600 ${
                            !isExpanded ? 'line-clamp-3' : ''
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      {/* Features - Only shown when expanded */}
                      <AnimatePresence>
                        {isExpanded && service.features && service.features.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-2 mb-4"
                          >
                            <p className="text-sm font-semibold text-gray-900 mb-3">
                              ¿Qué incluye?
                            </p>
                            {service.features.map((feature, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <Check className="h-4 w-4 text-accent-primary flex-shrink-0 mt-0.5" />
                                <span className="text-sm text-gray-700">{feature}</span>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Expand/Collapse Button */}
                      {(service.description.length > 150 || (service.features && service.features.length > 0)) && (
                        <button
                          onClick={() => toggleExpanded(service.id)}
                          className="flex items-center gap-1 text-sm text-accent-primary hover:text-accent-secondary transition-colors mb-4 font-medium"
                        >
                          {isExpanded ? (
                            <>
                              Ver menos <ChevronUp className="h-4 w-4" />
                            </>
                          ) : (
                            <>
                              Ver más <ChevronDown className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      )}

                      {/* Action Button */}
                      <div className="mt-auto pt-4">
                        <a
                          href={agendaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <Button
                            className="w-full gap-2"
                            rounded="full"
                          >
                            <Calendar className="h-4 w-4" />
                            Agendar Consulta
                          </Button>
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {filteredServices.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <p className="text-gray-500 text-lg">
              No hay servicios disponibles en esta categoría
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
