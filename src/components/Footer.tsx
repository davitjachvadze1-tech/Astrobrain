import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Reveal } from './MotionPrimitives';

export function Footer() {
  return (
    <footer className="bg-panel border-t border-line mt-14 sm:mt-16 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/45 to-transparent"
        aria-hidden="true"
      />
      <Reveal y={14} className="wrap pt-16 pb-10">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-10 text-left">
          {/* Column 1: Brand & Social */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <Link to="/" aria-label="AstroBrain მთავარი" className="inline-flex">
              <BrandLogo size="lg" />
            </Link>
            <p className="text-sm text-mute leading-relaxed max-w-sm">
              ინტერაქტიული პლატფორმა კოსმოსის შესასწავლად. აღმოაჩინე სამყაროს საიდუმლოებები!
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.facebook.com/profile.php?id=61585510065052"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain Facebook"
                className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-card hover:bg-raise text-ink transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/astro_brain1"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain Instagram"
                className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-card hover:bg-raise text-ink transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/company/astrobrain-%E2%80%A2-%E1%83%90%E1%83%A1%E1%83%A2%E1%83%A0%E1%83%9D%E1%83%91%E1%83%A0%E1%83%94%E1%83%98%E1%83%9C%E1%83%98"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="AstroBrain LinkedIn"
                className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-card hover:bg-raise text-ink transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div className="col-span-1 lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-ink">ნავიგაცია</h2>
            <ul className="text-sm text-mute">
              <li>
                <Link to="/" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  მთავარი
                </Link>
              </li>
              <li>
                <Link to="/learn" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  სწავლა
                </Link>
              </li>
              <li>
                <Link to="/solar-system" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  3D მზის სისტემა
                </Link>
              </li>
              <li>
                <Link to="/sky-map" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  ცის რუკა
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  ლიდერბორდი
                </Link>
              </li>
              <li>
                <Link to="/achievements" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  მიღწევები
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Learn */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-ink">სწავლა</h2>
            <ul className="text-sm text-mute">
              <li>
                <Link to="/learn?course=solar-system" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  მზის სისტემა
                </Link>
              </li>
              <li>
                <Link to="/learn?course=galaxies" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  გალაქტიკები
                </Link>
              </li>
              <li>
                <Link to="/learn?course=black-holes" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  შავი ხვრელები
                </Link>
              </li>
              <li>
                <Link to="/learn?course=stars" className="inline-flex items-center py-2 hover:text-ink transition-colors">
                  ვარსკვლავები
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="col-span-2 lg:col-span-3 pt-5 border-t border-line lg:pt-0 lg:border-t-0 space-y-2.5">
            <h2 className="text-sm font-semibold text-ink">კონტაქტი</h2>
            <p className="text-sm text-mute leading-relaxed">
              გაქვთ შეკითხვები? მოგვწერეთ!
            </p>
            <a
              href="mailto:info@astrobrain.ge"
              className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-link hover:text-link-hover transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>info@astrobrain.ge</span>
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-mute">
          <p className="tabular-nums">© 2026 Astrobrain. ყველა უფლება დაცულია.</p>
          <p>ასტრონომიის საგანმანათლებლო პლატფორმა</p>
        </div>
      </Reveal>
    </footer>
  );
}
