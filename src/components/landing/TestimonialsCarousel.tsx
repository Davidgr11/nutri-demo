'use client';

import { useEffect, useRef, useState } from 'react';
import type { Testimonial } from '@/types';

interface TestimonialsCarouselProps {
  testimonials: Testimonial[];
  speed?: number;
  pauseOnHover?: boolean;
}

export function TestimonialsCarousel({
  testimonials,
  speed = 40,
  pauseOnHover = true,
}: TestimonialsCarouselProps) {
  const [isPaused, setIsPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Duplicate testimonials for seamless loop
  const duplicatedTestimonials = [...testimonials, ...testimonials, ...testimonials];

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    let animationFrameId: number;
    let scrollPosition = 0;
    // Responsive item width based on screen size
    const isMobile = window.innerWidth < 768;
    const itemWidth = isMobile ? 300 : 400;
    const totalWidth = itemWidth * testimonials.length;

    const animate = () => {
      if (!isPaused && carousel) {
        scrollPosition += 0.5;

        // Reset position for seamless loop
        if (scrollPosition >= totalWidth) {
          scrollPosition = 0;
        }

        carousel.scrollLeft = scrollPosition;
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPaused, testimonials.length]);

  return (
    <div className="relative w-full overflow-hidden">
      {/* Fade effect on edges - lighter on mobile */}
      <div className="absolute left-0 top-0 bottom-0 w-12 md:w-32 bg-gradient-to-r from-pastel-pink/40 via-pastel-pink/20 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-12 md:w-32 bg-gradient-to-l from-pastel-peach/40 via-pastel-peach/20 to-transparent z-10 pointer-events-none" />

      <div
        ref={carouselRef}
        className="flex gap-4 md:gap-8 overflow-x-hidden py-4"
        onMouseEnter={() => pauseOnHover && setIsPaused(true)}
        onMouseLeave={() => pauseOnHover && setIsPaused(false)}
        style={{
          scrollBehavior: 'auto',
        }}
      >
        {duplicatedTestimonials.map((testimonial, index) => (
          <div
            key={`${testimonial.id}-${index}`}
            className="flex-shrink-0 w-[280px] md:w-[380px] bg-white p-4 md:p-6 rounded-2xl shadow-md hover:shadow-xl transition-all"
          >
            {/* Client Image and Info */}
            <div className="flex items-center gap-3 mb-3">
              {testimonial.image_url ? (
                <img
                  src={testimonial.image_url}
                  alt={testimonial.client_name}
                  className="w-12 h-12 md:w-16 md:h-16 rounded-full object-cover border-2 border-gray-200 flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white font-bold text-lg md:text-xl flex-shrink-0">
                  {testimonial.client_name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 text-sm md:text-base truncate">{testimonial.client_name}</p>
                <div className="flex items-center gap-0.5 mt-1">
                  {[...Array(testimonial.rating || 5)].map((_, i) => (
                    <span key={i} className="text-yellow-400 text-base md:text-lg">
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Quote */}
            <p className="text-gray-700 italic leading-relaxed text-sm line-clamp-4 text-justify">
              &ldquo;{testimonial.quote}&rdquo;
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
