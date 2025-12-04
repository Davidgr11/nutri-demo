'use client';

import { useEffect, useRef } from 'react';

interface InfiniteCarouselProps {
  items: string[];
  speed?: number; // Duration in seconds for one complete loop
  pauseOnHover?: boolean;
}

export function InfiniteCarousel({
  items,
  speed = 30,
  pauseOnHover = true
}: InfiniteCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollerRef.current) return;

    // Duplicate items for infinite scroll effect
    const scroller = scrollerRef.current;
    const scrollerInner = scroller.querySelector('[data-scroller-inner]') as HTMLDivElement;
    if (!scrollerInner) return;

    const scrollerContent = Array.from(scrollerInner.children);

    // Clone each item and append to create seamless loop
    scrollerContent.forEach((item) => {
      const duplicatedItem = item.cloneNode(true) as HTMLElement;
      duplicatedItem.setAttribute('aria-hidden', 'true');
      scrollerInner.appendChild(duplicatedItem);
    });
  }, [items]);

  return (
    <>
      <style>{`
        @keyframes scroll-left {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        .animate-scroll {
          animation: scroll-left linear infinite;
        }

        .animate-scroll:hover {
          animation-play-state: ${pauseOnHover ? 'paused' : 'running'};
        }
      `}</style>

      <div
        ref={scrollerRef}
        className="overflow-hidden relative"
        style={{
          maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
        }}
      >
        <div
          data-scroller-inner
          className="flex gap-4 w-max animate-scroll"
          style={{
            animationDuration: `${speed}s`,
          }}
        >
          {items.map((item, index) => (
            <div
              key={index}
              className="bg-white px-6 py-3 rounded-full shadow-md text-gray-700 font-medium hover:shadow-lg transition-shadow flex-shrink-0"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
