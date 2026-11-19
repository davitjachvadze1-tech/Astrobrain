import React from 'react';
import { Reveal } from '../components/MotionPrimitives';
import { VirtualSkyMap } from '../components/VirtualSkyMap';

export function SkyMapPage() {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <Reveal className="space-y-2 max-w-2xl border-b border-[rgba(100,130,255,0.16)] pb-6">
        <p className="text-xs font-medium tracking-wide uppercase text-[#3478F6]">
          ინტერაქტიული პლანეტარიუმი
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F5F7FF]">
          ვირტუალური ცის რუკა
        </h1>
        <p className="text-sm sm:text-base text-[#A4AEC4]">
          დაათვალიერე ჩრდილოეთისა და სეზონური ცის მთავარი თანავარსკვლავედები, გაფილტრე სეზონების მიხედვით და დააწკაპუნე ვარსკვლავთგროვებზე ასტრონომიული ფაქტებისა და მითოლოგიის გასაცნობად.
        </p>
      </Reveal>

      <Reveal delay={0.08}>
        <VirtualSkyMap />
      </Reveal>
    </div>
  );
}
