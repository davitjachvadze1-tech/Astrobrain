import React from 'react';
import { Reveal } from '../components/MotionPrimitives';
import { PageHeader } from '../components/PageHeader';
import { VirtualSkyMap } from '../components/VirtualSkyMap';

export function SkyMapPage() {
  return (
    <div className="wrap pt-10 sm:pt-14 space-y-10">
      <PageHeader
        title="ვირტუალური ცის რუკა"
        description="დაათვალიერე ჩრდილოეთისა და სეზონური ცის მთავარი თანავარსკვლავედები, გაფილტრე სეზონების მიხედვით და დააწკაპუნე ვარსკვლავთგროვებზე ასტრონომიული ფაქტებისა და მითოლოგიის გასაცნობად."
      />
      <Reveal delay={0.08}>
        <VirtualSkyMap />
      </Reveal>
    </div>
  );
}
