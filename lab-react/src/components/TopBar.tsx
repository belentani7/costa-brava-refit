import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UI_TEXT } from '../lib/i18n';
import type { BrandMode, LocaleCode } from '../lib/types';

interface TopBarProps {
  brand: BrandMode;
  locale: LocaleCode;
  onOpenOps: () => void;
  onScrollToBooking: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  brand,
  locale,
  onOpenOps,
  onScrollToBooking,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_TEXT[locale];
  const isDespedidas = brand === 'despedidas';

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDespedidas
          ? 'bg-[#071824]/95 border-white/10 text-[#FFF8EE]'
          : 'bg-[#061C2B]/95 border-white/10 text-[#F7F5EF]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element clean Brand Wordmark */}
        <a
          href="#top"
          className="min-w-0 truncate font-serif text-sm font-bold tracking-wider text-white sm:text-lg lg:whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#49C9C4]"
        >
          {isDespedidas ? t.brandDespedidas : t.brandCatamaran}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-5 text-sm font-medium">
          <a
            href="#flota"
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t.navFleet}
          </a>
          <a
            href="#galeria"
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t.navGallery}
          </a>
          <a
            href="#cartografia"
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t.navMap}
          </a>
          <a
            href="#experiencias"
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t.navExperiences}
          </a>
          <a
            href="#reservas"
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {t.navBooking}
          </a>
          <button
            type="button"
            onClick={onOpenOps}
            className="text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline cursor-pointer"
          >
            {t.navOps}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onScrollToBooking}
            className={`hidden sm:inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDespedidas
                ? 'bg-[#FF674D] text-white hover:bg-[#ff5235]'
                : 'bg-[#D8C8AB] text-[#061C2B] hover:bg-[#e5d8c0]'
            }`}
          >
            {t.ctaConfigure}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Menú móvil"
          className="lg:hidden border-t border-white/10 bg-[#061C2B] px-4 py-3 space-y-1"
        >
          {[
            { href: '#flota', label: t.navFleet },
            { href: '#galeria', label: t.navGallery },
            { href: '#cartografia', label: t.navMap },
            { href: '#experiencias', label: t.navExperiences },
            { href: '#reservas', label: t.navBooking },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenOps();
            }}
            className="block w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10 cursor-pointer"
          >
            {t.navOps}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onScrollToBooking();
            }}
            className={`mt-2 w-full min-h-[44px] rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer ${
              isDespedidas ? 'bg-[#FF674D] text-white' : 'bg-[#D8C8AB] text-[#061C2B]'
            }`}
          >
            {t.ctaConfigure}
          </button>
        </nav>
      )}
    </header>
  );
};
