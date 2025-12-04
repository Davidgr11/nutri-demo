'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Award, User } from 'lucide-react';
import Image from 'next/image';

interface HeroProps {
  profileImage?: string | null;
  fullName?: string;
  quote?: string | null;
  professionalLicense?: string | null;
  stat1Label?: string | null;
  stat1Value?: number | null;
  stat2Label?: string | null;
  stat2Value?: number | null;
  stat3Label?: string | null;
  stat3Value?: number | null;
}

export function Hero({
  profileImage,
  fullName,
  quote,
  professionalLicense,
  stat1Label,
  stat1Value,
  stat2Label,
  stat2Value,
  stat3Label,
  stat3Value
}: HeroProps) {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-pastel-pink/40 via-pastel-lavender/40 to-pastel-peach/40" />

      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-accent-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-secondary/10 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 container-main">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center lg:justify-center order-1 lg:order-1"
          >
            <div className="relative">
              {/* Main image container */}
              <div className="relative w-80 h-80 md:w-96 md:h-96">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-primary to-accent-secondary rounded-full opacity-20 blur-2xl" />
                <div className="relative w-full h-full rounded-full overflow-hidden border-8 border-white shadow-2xl bg-gray-100">
                  {profileImage ? (
                    <Image
                      src={profileImage}
                      alt={fullName || 'Nutrióloga'}
                      fill
                      className="object-cover"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pastel-pink to-pastel-lavender">
                      <User className="w-32 h-32 text-white/50" />
                    </div>
                  )}
                </div>
              </div>

              {/* Floating badge */}
              {professionalLicense && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="absolute -bottom-6 -right-6 bg-white rounded-2xl shadow-xl p-4 border border-gray-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-accent-primary/10 rounded-full flex items-center justify-center">
                      <Award className="w-6 h-6 text-accent-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 font-medium">Cédula Profesional</p>
                      <p className="text-sm font-bold text-gray-900">{professionalLicense}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Right Column - Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="order-2 lg:order-2 text-center lg:text-left"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="inline-block mb-4"
            >
              <span className="bg-accent-primary/20 text-accent-primary px-4 py-2 rounded-full text-sm font-semibold">
                Nutrición Profesional
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-gray-900 mb-6"
            >
              {fullName || 'Tu Nutrióloga de Confianza'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-md md:text-lg text-gray-600 mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0 italic"
            >
              &ldquo;{quote || 'Transformemos juntos tu vida hacia una alimentación saludable'}&rdquo;
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button
                size="lg"
                rounded="full"
                className="group shadow-lg hover:shadow-xl"
                onClick={() => scrollToSection('#servicios')}
              >
                Agendar
              </Button>

              <Button
                size="lg"
                rounded="full"
                variant="outline"
                className="shadow-md hover:shadow-lg"
                onClick={() => scrollToSection('#sobre-mi')}
              >
                Sobre Mí
              </Button>
            </motion.div>

            {/* Stats or features */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-12 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0"
            >
              <div className="text-center lg:text-left">
                <p className="text-2xl md:text-3xl font-bold text-accent-primary">{stat1Value || 100}+</p>
                <p className="text-xs md:text-sm text-gray-600">{stat1Label || 'Clientes Satisfechos'}</p>
              </div>
              <div className="text-center lg:text-left">
                <p className="text-2xl md:text-3xl font-bold text-accent-primary">{stat2Value || 5}+</p>
                <p className="text-xs md:text-sm text-gray-600">{stat2Label || 'Años de Experiencia'}</p>
              </div>
              <div className="text-center lg:text-left">
                <p className="text-2xl md:text-3xl font-bold text-accent-primary">{stat3Value || 95}%</p>
                <p className="text-xs md:text-sm text-gray-600">{stat3Label || 'Tasa de Éxito'}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      
    </section>
  );
}
