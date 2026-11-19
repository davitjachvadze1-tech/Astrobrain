import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Reveal } from './MotionPrimitives';

export function Footer() {
  return (
    <footer className="bg-[#0A1022] border-t border-[rgba(100,130,255,0.18)] mt-14 sm:mt-16 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3478F6]/45 to-transparent"
        aria-hidden="true"
      />
      <Reveal y={14} className="max-w-[1400px] mx-auto px-5 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-10 text-left">
          {/* Column 1: Brand & Social */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <Link to="/" aria-label="AstroBrain მთავარი" className="inline-flex">
              <BrandLogo size="lg" />
            </Link>
            <p className="text-sm text-[#A4AEC4] leading-relaxed max-w-sm">
              ინტერაქტიული პლატფორმა კოსმოსის შესასწავლად. აღმოაჩინე სამყაროს საიდუმლოებები!
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.facebook.com/profile.php?id=61585510065052"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain Facebook"
                className="w-11 h-11 inline-flex items-center justify-center rounded-[8px] bg-[#0D152B] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] hover:border-[#3478F6]/50 hover:-translate-y-0.5 transition-all"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/astro_brain1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain Instagram"
                className="w-11 h-11 inline-flex items-center justify-center rounded-[8px] bg-[#0D152B] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] hover:border-[#3478F6]/50 hover:-translate-y-0.5 transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/company/astrobrain-%E2%80%A2-%E1%83%90%E1%83%A1%E1%83%A2%E1%83%A0%E1%83%9D%E1%83%91%E1%83%A0%E1%83%94%E1%83%98%E1%83%9C%E1%83%98"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain LinkedIn"
                className="w-11 h-11 inline-flex items-center justify-center rounded-[8px] bg-[#0D152B] border border-[rgba(100,130,255,0.18)] text-[#A4AEC4] hover:text-[#F5F7FF] hover:border-[#3478F6]/50 hover:-translate-y-0.5 transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="col-span-1 lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-[#F5F7FF]">ნავიგაცია</h2>
            <ul className="space-y-1.5 text-sm text-[#A4AEC4]">
              <li>
                <Link to="/" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  მთავარი
                </Link>
              </li>
              <li>
                <Link to="/learn" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  სწავლა
                </Link>
              </li>
              <li>
                <Link to="/solar-system" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  3D მზის სისტემა
                </Link>
              </li>
              <li>
                <Link to="/sky-map" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  ცის რუკა
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  ლიდერბორდი
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  მიღწევები
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Learn */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-[#F5F7FF]">სწავლა</h2>
            <ul className="space-y-1.5 text-sm text-[#A4AEC4]">
              <li>
                <Link to="/learn?course=solar-system" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  მზის სისტემა
                </Link>
              </li>
              <li>
                <Link to="/learn?course=galaxies" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  გალაქტიკები
                </Link>
              </li>
              <li>
                <Link to="/learn?course=black-holes" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  შავი ხვრელები
                </Link>
              </li>
              <li>
                <Link to="/learn?course=stars" className="inline-flex items-center py-1 hover:text-[#F5F7FF] transition-colors">
                  ვარსკვლავები
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="col-span-2 lg:col-span-3 pt-5 border-t border-[rgba(100,130,255,0.12)] lg:pt-0 lg:border-t-0 space-y-2.5">
            <h2 className="text-sm font-semibold text-[#F5F7FF]">კონტაქტი</h2>
            <p className="text-sm text-[#A4AEC4] leading-relaxed">
              გაქვთ შეკითხვები? მოგვწერეთ!
            </p>
            <a
              href="mailto:info@astrobrain.ge"
              className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[#3478F6] hover:text-[#5c94ff] transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>info@astrobrain.ge</span>
            </a>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-[rgba(100,130,255,0.18)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#A4AEC4]">
          <p className="tabular-nums">© 2026 Astrobrain. ყველა უფლება დაცულია.</p>
          <p>ასტრონომიის საგანმანათლებლო პლატფორმა</p>
        </div>
      </Reveal>
    </footer>
  );
}
