'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Award, Heart, Users, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { InfiniteCarousel } from './InfiniteCarousel';
import type { Education, Certification, UserProfile } from '@/types';

interface AboutSectionProps {
  profile: UserProfile | null;
}

export function AboutSection({ profile }: AboutSectionProps) {
  if (!profile) return null;

  const education = profile.education as Education[] | null;
  const certifications = profile.certifications as Certification[] | null;
  const specialties = profile.specialties || [];
  const treatments = profile.treatments || [];
  const targetAudience = profile.target_audience || [];

  const [showAllSpecialties, setShowAllSpecialties] = useState(false);
  const [showAllTreatments, setShowAllTreatments] = useState(false);

  const displayedSpecialties = showAllSpecialties ? specialties : specialties.slice(0, 4);
  const displayedTreatments = showAllTreatments ? treatments : treatments.slice(0, 4);

  return (
    <section id="sobre-mi" className="section-spacing bg-gradient-to-br from-pastel-mint/40 to-pastel-pink/40">
      <div className="container-main">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
            Sobre Mí
          </h2>
          {profile.bio && (
            <p className="text-justify text-gray-700 max-w-3xl mx-auto leading-relaxed">
              {profile.bio}
            </p>
          )}
        </motion.div>


        {/* Target Audience Section */}
        {targetAudience.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-3 mb-8 justify-left">
              <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-900">
                ¿A Quiénes Atiendo?
              </h3>
            </div>
            <div className="pb-10 px-4 rounded-3xl">
              <InfiniteCarousel items={targetAudience} speed={30} pauseOnHover={true} />
            </div>
          </motion.div>
        )}

        {/* Education Section */}
        {education && education.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-16"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-accent-primary" />
              </div>
              <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-900">
                Formación Académica
              </h3>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {education.map((edu, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                      <span className="text-2xl font-bold text-accent-primary">{edu.year}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-lg mb-1">{edu.degree}</h4>
                      <p className="text-gray-600">{edu.school}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Specialties & Treatments Section */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Specialties */}
          {specialties.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-accent-secondary/10 rounded-full flex items-center justify-center">
                  <Heart className="w-6 h-6 text-accent-secondary" />
                </div>
                <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-900">
                  Especialidades
                </h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {displayedSpecialties.map((specialty, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-gradient-to-r from-accent-primary to-accent-secondary text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-default"
                  >
                    {specialty}
                  </motion.span>
                ))}
              </div>
              {specialties.length > 4 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllSpecialties(!showAllSpecialties)}
                  className="mt-4"
                >
                  {showAllSpecialties ? 'Ver menos' : `Ver ${specialties.length - 4} más`}
                </Button>
              )}
            </motion.div>
          )}

          {/* Treatments */}
          {treatments.length > 0 && (
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-accent-primary" />
                </div>
                <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-900">
                  Tratamientos
                </h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {displayedTreatments.map((treatment, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white border-2 border-accent-primary text-accent-primary px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-accent-primary hover:text-white transition-all cursor-default"
                  >
                    {treatment}
                  </motion.span>
                ))}
              </div>
              {treatments.length > 4 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllTreatments(!showAllTreatments)}
                  className="mt-4"
                >
                  {showAllTreatments ? 'Ver menos' : `Ver ${treatments.length - 4} más`}
                </Button>
              )}
            </motion.div>
          )}
        </div>

        {/* Certifications Section */}
        {certifications && certifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-4"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-accent-secondary/10 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-accent-secondary" />
              </div>
              <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-900">
                Certificaciones
              </h3>
            </div>
            <div className="overflow-x-auto pb-4 -mx-4 px-4">
              <div className="flex gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
                {certifications.map((cert, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="min-w-[280px] md:min-w-0 bg-white p-6 rounded-2xl border-2 border-accent-secondary/20 shadow-lg hover:shadow-xl hover:border-accent-secondary transition-all"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-accent-secondary/10 rounded-full flex items-center justify-center">
                        <Award className="w-6 h-6 text-accent-secondary" />
                      </div>
                      <span className="text-sm font-bold text-accent-secondary">{cert.year}</span>
                    </div>
                    <h4 className="font-bold text-gray-900 mb-2 text-lg">{cert.name}</h4>
                    <p className="text-gray-600 text-sm">{cert.institution}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        
      </div>
    </section>
  );
}
