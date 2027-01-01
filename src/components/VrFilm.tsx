import React, { useRef, useState } from 'react';
import { Play } from 'lucide-react';

/** The AstroBrain headset film: Astro the alien guides the viewer through space, in Georgian. */
export function VrFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const handlePlay = () => {
    setStarted(true);
    const video = videoRef.current;
    if (!video) return;
    void video.play().catch(() => undefined);
    video.focus();
  };

  return (
    <section aria-labelledby="vr-film-title" className="grid lg:grid-cols-[1.9fr_1fr] gap-6 lg:gap-10 items-center">
      <div className="theme-dark relative overflow-hidden rounded-[2rem] bg-black">
        <video
          ref={videoRef}
          src="/video/astrobrain-vr.mp4"
          poster="/video/astrobrain-vr.webp"
          controls={started}
          playsInline
          preload="none"
          onPlay={() => setStarted(true)}
          aria-label="AstroBrain-ის VR მოგზაურობა ასტროსთან ერთად"
          className="block w-full aspect-video"
        />
        {!started && (
          <button
            type="button"
            onClick={handlePlay}
            aria-label="VR ვიდეოს ჩართვა ხმით"
            className="absolute inset-0 w-full h-full flex items-center justify-center cursor-pointer group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-brand rounded-[2rem]"
          >
            <span className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#ffffff] text-[#3478F6] shadow-xl inline-flex items-center justify-center transition-transform group-hover:scale-105">
              <Play className="w-9 h-9 sm:w-11 sm:h-11 ml-1 fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <div className="space-y-4">
        <h2 id="vr-film-title" className="title-lg">
          იმოგზაურე ასტროსთან ერთად
        </h2>
        <p className="text-base text-mute leading-relaxed">
          გაიკეთე VR სათვალე და ასტრო მარსზე, მთვარეზე, სატურნის რგოლებთან და შორეულ პლანეტებზე წაგიყვანს. ბოლოს ერთ კითხვას დაგისვამს.
        </p>
        <p className="text-sm font-semibold">ჩართე ხმა და გახსენი სრულ ეკრანზე</p>
      </div>
    </section>
  );
}
