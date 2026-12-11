import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Compass, MessageSquare, Radio, Sparkles, Sun, Sunset, Waves } from 'lucide-react';
import { BOARDING_PORTS, GENERATED_MEDIA } from '../lib/catalog';
import { LOCALE_OPTIONS, UI_TEXT } from '../lib/i18n';
import { boatAudioEngine, RADIO_STATIONS, type RadioStationId } from '../lib/audioEngine';
import { VOYAGE_PRESETS, type AtmosphereMode, type VoyagePreset } from '../lib/voyageTimeline';
import type {
  BookingInput,
  BrandMode,
  GpuQualityMode,
  LocaleCode,
  SiteSettings,
  Vessel,
} from '../lib/types';
import { OceanShaderCanvas } from './OceanShaderCanvas';

interface HeroSectionProps {
  brand: BrandMode;
  locale: LocaleCode;
  gpuQuality: GpuQualityMode;
  atmosphere: AtmosphereMode;
  vessels: Vessel[];
  settings: SiteSettings;
  bookingInput: BookingInput;
  onChangeBrand: (mode: BrandMode) => void;
  onChangeLocale: (loc: LocaleCode) => void;
  onChangeGpuQuality: (q: GpuQualityMode) => void;
  onChangeAtmosphere: (mode: AtmosphereMode) => void;
  onQuickSearchChange: (patch: Partial<BookingInput>) => void;
  onQuickSearchSubmit: () => void;
  onApplyPreset: (preset: VoyagePreset) => void;
  onOpenAiConcierge: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  brand,
  locale,
  gpuQuality,
  atmosphere,
  vessels,
  settings,
  bookingInput,
  onChangeBrand,
  onChangeLocale,
  onChangeGpuQuality,
  onChangeAtmosphere,
  onQuickSearchChange,
  onQuickSearchSubmit,
  onApplyPreset,
  onOpenAiConcierge,
}) => {
  const t = UI_TEXT[locale];
  const isDespedidas = brand === 'despedidas';
  const heroImage =
    isDespedidas || atmosphere === 'sunset'
      ? GENERATED_MEDIA.heroDespedidas
      : GENERATED_MEDIA.heroCatamaran;
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const bgParallaxRef = useRef<HTMLDivElement | null>(null);
  const [radioStation, setRadioStation] = useState<RadioStationId>('off');

  const availableVessels = vessels.filter((v) => v.status === 'available');

  useEffect(() => {
    return () => {
      boatAudioEngine.stop();
    };
  }, []);

  const handleRadioSelect = (stationId: RadioStationId) => {
    setRadioStation(stationId);
    boatAudioEngine.setStation(stationId);
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroCopyRef.current) return;
    const targets = heroCopyRef.current.querySelectorAll('[data-hero-stagger]');
    if (!targets.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, heroCopyRef);
    return () => ctx.revert();
  }, [brand]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!bgParallaxRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    bgParallaxRef.current.style.transform = `scale(1.04) translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
  };

  const resetHeroParallax = () => {
    if (!bgParallaxRef.current) return;
    bgParallaxRef.current.style.transform = 'scale(1.04) translate3d(0px, 0px, 0)';
  };

  const atmosphereOverlayClass =
    atmosphere === 'sunset'
      ? 'from-[#071824]/92 via-[#2b1a23]/58 to-[#FF674D]/22'
      : atmosphere === 'morning'
      ? 'from-[#061C2B]/88 via-[#083848]/58 to-[#49C9C4]/18'
      : isDespedidas
      ? 'from-[#071824]/92 via-[#071824]/70 to-[#071824]/35'
      : 'from-[#061C2B]/92 via-[#061C2B]/68 to-[#061C2B]/30';

  return (
    <section
      id="top"
      data-brand={brand}
      data-atmosphere={atmosphere}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={resetHeroParallax}
      className={`relative overflow-hidden text-white ${
        isDespedidas ? 'bg-[#071824]' : 'bg-[#061C2B]'
      }`}
    >
      {/* Background Photography with Subtle Pointer Parallax & Measured Contrast Scrim */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          ref={bgParallaxRef}
          className="h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: 'scale(1.04) translate3d(0px, 0px, 0)' }}
        >
          <img
            src={heroImage}
            alt={
              isDespedidas || atmosphere === 'sunset'
                ? 'Grupo celebrando al atardecer en la proa de un catamarán frente a Lloret de Mar'
                : 'Catamarán de vela navegando junto a los acantilados de la Costa Brava'
            }
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center transition-all duration-700"
          />
        </div>
        <div className={`absolute inset-0 bg-gradient-to-r transition-colors duration-500 ${atmosphereOverlayClass}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061C2B] via-transparent to-black/30" />
      </div>

      {/* BELENTANI HYPERGL Adaptive Marine Refraction Layer */}
      <OceanShaderCanvas brand={brand} quality={gpuQuality} atmosphere={atmosphere} />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-5">
        {/* Workspace Toolbar inside Hero (Brand Switcher + Atmosphere + Boat Radio + 10 Languages + GPU Governor) */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/15 pb-3.5">
          <div className="flex flex-wrap items-center gap-3">
            {/* Dual Experience Switcher */}
            <div
              role="group"
              aria-label={t.modeSwitchLabel}
              className="inline-flex items-center rounded-lg bg-black/40 p-1 border border-white/15"
            >
              <button
                type="button"
                onClick={() => onChangeBrand('catamaran')}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !isDespedidas
                    ? 'bg-[#F7F5EF] text-[#061C2B]'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {t.modeCatamaran}
              </button>
              <button
                type="button"
                onClick={() => onChangeBrand('despedidas')}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isDespedidas
                    ? 'bg-[#FF674D] text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {t.modeDespedidas}
              </button>
            </div>

            {/* Atmosphere Lighting Selector (Morning / Afternoon / Golden Sunset) */}
            <div
              role="group"
              aria-label="Luz y momento de navegación"
              className="inline-flex flex-wrap items-center rounded-lg bg-black/40 p-1 border border-white/15"
            >
              {(
                [
                  { id: 'morning', label: 'Mañana', Icon: Sun },
                  { id: 'afternoon', label: 'Tarde Vela', Icon: Waves },
                  { id: 'sunset', label: 'Golden Sunset', Icon: Sunset },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = atmosphere === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeAtmosphere(id)}
                    className={`min-h-[34px] inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#49C9C4] text-[#061C2B] font-semibold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Onboard Acoustic & Deck Radio Tuner */}
            <div
              role="group"
              aria-label="Radio de cubierta y sonido marino"
              className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-black/40 p-1 border border-white/15"
            >
              <span className="inline-flex items-center gap-1 px-2 text-xs font-mono text-[#64E7D7]">
                <Radio className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">FM</span>
              </span>
              {RADIO_STATIONS.map((station) => {
                const active = radioStation === station.id;
                return (
                  <button
                    key={station.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleRadioSelect(station.id)}
                    className={`min-h-[32px] inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? station.id === 'off'
                          ? 'bg-white/20 text-white'
                          : 'bg-[#FF674D] text-white'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <span>{station.label}</span>
                    {active && station.id !== 'off' && (
                      <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                        <span className="w-[2px] bg-white animate-[eqBar_0.7s_ease-in-out_infinite]" style={{ height: '65%' }} />
                        <span className="w-[2px] bg-white animate-[eqBar_0.55s_ease-in-out_infinite_0.15s]" style={{ height: '100%' }} />
                        <span className="w-[2px] bg-white animate-[eqBar_0.8s_ease-in-out_infinite_0.3s]" style={{ height: '50%' }} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 10-Language Segmented Control */}
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex flex-wrap items-center rounded-lg bg-black/40 p-1 border border-white/15"
            >
              {LOCALE_OPTIONS.map((opt) => {
                const active = locale === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    title={opt.nativeName}
                    aria-label={opt.nativeName}
                    onClick={() => onChangeLocale(opt.code)}
                    className={`min-h-[32px] min-w-[28px] rounded px-1.5 text-xs font-mono font-medium transition-colors cursor-pointer ${
                      active
                        ? isDespedidas
                          ? 'bg-[#FFB44F] text-[#071824] font-bold'
                          : 'bg-[#49C9C4] text-[#061C2B] font-bold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Adaptive GPU Governor */}
            <label className="inline-flex items-center gap-2 text-xs text-white/80">
              <span className="sr-only">Rendimiento gráfico</span>
              <select
                aria-label="Rendimiento gráfico"
                value={gpuQuality}
                onChange={(e) => onChangeGpuQuality(e.target.value as GpuQualityMode)}
                className="min-h-[36px] rounded-lg border border-white/15 bg-black/45 px-2.5 text-xs font-mono text-white focus:outline-none focus:border-[#49C9C4]"
              >
                <option value="auto">GPU: Auto</option>
                <option value="high">GPU: Alta</option>
                <option value="eco">GPU: Eco</option>
              </select>
            </label>
          </div>
        </div>

        {/* Main Hero Editorial Copy */}
        <div ref={heroCopyRef} className="max-w-3xl">
          <p
            data-hero-stagger
            className={`mb-3 text-xs sm:text-sm font-medium tracking-wide ${
              isDespedidas || atmosphere === 'sunset' ? 'text-[#FFB44F]' : 'text-[#D8C8AB]'
            }`}
          >
            {isDespedidas ? t.heroKickerDesp : t.heroKickerCat}
          </p>

          <h1
            data-hero-stagger
            className="font-serif text-[clamp(2.25rem,4.4vw,3.85rem)] font-bold leading-[1.08] text-white mb-5"
          >
            {isDespedidas ? t.heroTitleDesp : t.heroTitleCat}
          </h1>

          <p
            data-hero-stagger
            className="max-w-2xl text-base sm:text-lg leading-relaxed text-white/85 mb-8"
          >
            {isDespedidas ? t.heroSubDesp : t.heroSubCat}
          </p>

          {/* Primary Focal CTA + Secondary Links */}
          <div data-hero-stagger className="mb-9 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onQuickSearchSubmit}
              className={`min-h-[48px] inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isDespedidas
                  ? 'bg-[#FF674D] text-white hover:bg-[#ff5235]'
                  : 'bg-[#D8C8AB] text-[#061C2B] hover:bg-[#e5d8c0]'
              }`}
            >
              <span>{isDespedidas ? t.heroPrimaryDesp : t.heroPrimaryCat}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href="#flota"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
            >
              {t.heroSecondary}
            </a>

            <a
              href="#cartografia"
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3 text-sm font-medium text-white hover:border-[#49C9C4] transition-colors whitespace-nowrap shrink-0"
            >
              <Compass className="h-4 w-4 text-[#49C9C4]" />
              <span>{t.navMap}</span>
            </a>

            <button
              type="button"
              onClick={onOpenAiConcierge}
              className="min-h-[48px] inline-flex items-center gap-2 rounded-lg border border-[#49C9C4]/45 bg-black/40 px-5 py-3 text-sm font-medium text-white hover:border-[#49C9C4] hover:bg-black/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-[#49C9C4]" />
              <span>{t.aiLauncher}</span>
            </button>
          </div>
        </div>

        {/* Full-Width 5-Column Quick Availability Strip */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onQuickSearchSubmit();
          }}
          className="grid grid-cols-1 gap-3 rounded-xl border border-white/15 bg-[#061C2B]/85 p-4 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
        >
          <div>
            <label htmlFor="qs-port" className="mb-1.5 block text-xs font-medium text-white/80">
              {t.qsPort}
            </label>
            <select
              id="qs-port"
              value={bookingInput.portId}
              onChange={(e) => onQuickSearchChange({ portId: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-white/20 bg-black/40 px-3 text-sm text-white focus:border-[#49C9C4] focus:outline-none"
            >
              {BOARDING_PORTS.map((port) => (
                <option key={port.id} value={port.id}>
                  {port.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="qs-date" className="mb-1.5 block text-xs font-medium text-white/80">
              {t.qsDate}
            </label>
            <input
              id="qs-date"
              type="date"
              value={bookingInput.date}
              onChange={(e) => onQuickSearchChange({ date: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-white/20 bg-black/40 px-3 text-sm text-white focus:border-[#49C9C4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="qs-adults" className="mb-1.5 block text-xs font-medium text-white/80">
              {t.qsAdults}
            </label>
            <input
              id="qs-adults"
              type="number"
              min={1}
              max={240}
              value={bookingInput.adults}
              onChange={(e) =>
                onQuickSearchChange({ adults: Math.max(1, parseInt(e.target.value, 10) || 1) })
              }
              className="min-h-[44px] w-full rounded-lg border border-white/20 bg-black/40 px-3 text-sm font-mono tabular-nums text-white focus:border-[#49C9C4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="qs-vessel" className="mb-1.5 block text-xs font-medium text-white/80">
              {t.qsVessel}
            </label>
            <select
              id="qs-vessel"
              value={bookingInput.vesselId}
              onChange={(e) => onQuickSearchChange({ vesselId: e.target.value })}
              className="min-h-[44px] w-full rounded-lg border border-white/20 bg-black/40 px-3 text-sm text-white focus:border-[#49C9C4] focus:outline-none"
            >
              {availableVessels.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.maxGuests} pax)
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className={`min-h-[44px] w-full rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              isDespedidas
                ? 'bg-[#006CFF] text-white hover:bg-[#0058d6]'
                : 'bg-[#087D91] text-white hover:bg-[#066373]'
            }`}
          >
            {t.qsSubmit}
          </button>
        </form>

        {/* 1-Click Scenario Launcher Strip (Maximum Interactive Possibilities) */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {VOYAGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              className="group flex flex-col justify-between rounded-lg border border-white/15 bg-black/30 px-3.5 py-2.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#49C9C4] hover:bg-black/50 cursor-pointer"
            >
              <span className="flex items-center justify-between gap-2 text-xs font-semibold text-white">
                <span>{preset.label[locale]}</span>
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#49C9C4] opacity-75 group-hover:opacity-100" />
              </span>
              <span className="mt-0.5 text-xs text-white/65">{preset.subtitle[locale]}</span>
            </button>
          ))}
        </div>

        {/* Quiet Weather & Port Notice */}
        <p className="mt-4 text-xs text-white/75">
          {locale === 'es' ? settings.weatherAdvisory : t.mapDisclaimer}
        </p>
      </div>
    </section>
  );
};
