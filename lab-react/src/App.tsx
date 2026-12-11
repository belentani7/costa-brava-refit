/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BOARDING_PORTS,
  DEFAULT_SITE_SETTINGS,
  INITIAL_VESSELS,
  ROUTES_ITINERARIES,
} from './lib/catalog';
import type { AtmosphereMode, VoyagePreset } from './lib/voyageTimeline';
import type {
  AgentAction,
  BookingInput,
  BookingRecord,
  BrandMode,
  GpuQualityMode,
  LocaleCode,
  SiteSettings,
  Vessel,
} from './lib/types';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { FleetSection } from './components/FleetSection';
import { GallerySection } from './components/GallerySection';
import { NauticalMapSection } from './components/NauticalMapSection';
import { ExperiencesAndComparator } from './components/ExperiencesAndComparator';
import { BookingConfigurator, ProformaModal } from './components/BookingConfigurator';
import { OperationsPortalModal } from './components/OperationsPortalModal';
import { AiConciergeDrawer } from './components/AiConciergeDrawer';
import { LegalAndCookieBar } from './components/LegalAndCookieBar';

gsap.registerPlugin(ScrollTrigger);

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 5);
  return d.toISOString().slice(0, 10);
}

export default function App() {
  const [brand, setBrand] = useState<BrandMode>('catamaran');
  const [locale, setLocale] = useState<LocaleCode>('es');
  const [gpuQuality, setGpuQuality] = useState<GpuQualityMode>('auto');
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('afternoon');
  const [vessels, setVessels] = useState<Vessel[]>(INITIAL_VESSELS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const [activeRouteId, setActiveRouteId] = useState<string>(ROUTES_ITINERARIES[0].id);
  const [dossierVesselId, setDossierVesselId] = useState<string | null>(null);
  const [activeGalleryPhotoId, setActiveGalleryPhotoId] = useState<string | null>(null);
  const [opsOpen, setOpsOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [proformaBooking, setProformaBooking] = useState<BookingRecord | null>(null);
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);

  const [bookingInput, setBookingInput] = useState<BookingInput>({
    brand: 'catamaran',
    bookingKind: 'request',
    serviceId: 'cat-shared-coast',
    vesselId: 'lady-joana',
    portId: 'lloret',
    date: getDefaultDate(),
    timeSlot: BOARDING_PORTS[0].schedules[0],
    duration: 'shared_3h',
    adults: 4,
    minors: 0,
    extras: {
      catering: false,
      openBar: false,
      djSound: false,
      waterToys: false,
      transfer: false,
    },
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    notes: '',
  });

  const mainContentRef = useRef<HTMLElement | null>(null);

  const fetchServerState = useCallback(async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.vessels)) setVessels(data.vessels);
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.bookings)) setBookings(data.bookings);
    } catch {
      // Keep initial fallback catalog if offline
    }
  }, []);

  useEffect(() => {
    fetchServerState();
  }, [fetchServerState]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDossierVesselId(null);
        setActiveGalleryPhotoId(null);
        setOpsOpen(false);
        setProformaBooking(null);
        setAiOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !mainContentRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-gsap-card]');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0.92, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            delay: Math.min(0.18, (i % 3) * 0.06),
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });
    }, mainContentRef);

    return () => ctx.revert();
  }, [brand]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBrandChange = (nextBrand: BrandMode) => {
    if (nextBrand === brand) return;
    setBrand(nextBrand);
    setAtmosphere(nextBrand === 'despedidas' ? 'sunset' : 'afternoon');
    setBookingInput((prev) => ({
      ...prev,
      brand: nextBrand,
      vesselId:
        nextBrand === 'despedidas' && prev.vesselId === 'bluesail-private'
          ? 'sensation-iii'
          : prev.vesselId,
      serviceId: nextBrand === 'despedidas' ? 'desp-party-shared' : 'cat-shared-coast',
      extras:
        nextBrand === 'despedidas'
          ? { ...prev.extras, djSound: true }
          : { ...prev.extras },
    }));

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && mainContentRef.current) {
      gsap.fromTo(
        mainContentRef.current,
        { opacity: 0.88, y: 6 },
        { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }
  };

  const updateBookingInput = (patch: Partial<BookingInput>) => {
    setBookingInput((prev) => {
      const nextPortId = patch.portId ?? prev.portId;
      const port = BOARDING_PORTS.find((p) => p.id === nextPortId) || BOARDING_PORTS[0];
      const candidateSlot = patch.timeSlot ?? prev.timeSlot;
      const resolvedSlot = port.schedules.includes(candidateSlot)
        ? candidateSlot
        : port.schedules[0];
      return {
        ...prev,
        ...patch,
        timeSlot: resolvedSlot,
        extras: patch.extras ? { ...prev.extras, ...patch.extras } : prev.extras,
      };
    });
  };

  const handleAtmosphereChange = (mode: AtmosphereMode) => {
    setAtmosphere(mode);
    const port = BOARDING_PORTS.find((p) => p.id === bookingInput.portId) || BOARDING_PORTS[0];
    const slot =
      mode === 'sunset'
        ? port.schedules.find((s) => s.toLowerCase().includes('sunset')) || port.schedules[port.schedules.length - 1]
        : mode === 'morning'
        ? port.schedules[0]
        : port.schedules[1] || port.schedules[0];
    updateBookingInput({ timeSlot: slot });
  };

  const handleApplyPreset = (preset: VoyagePreset) => {
    setBrand(preset.brand);
    setAtmosphere(preset.atmosphere);
    const port = BOARDING_PORTS.find((p) => p.id === preset.portId) || BOARDING_PORTS[0];
    const slot =
      preset.atmosphere === 'sunset'
        ? port.schedules.find((s) => s.toLowerCase().includes('sunset')) || port.schedules[0]
        : preset.atmosphere === 'afternoon'
        ? port.schedules[1] || port.schedules[0]
        : port.schedules[0];

    updateBookingInput({
      brand: preset.brand,
      portId: preset.portId,
      vesselId: preset.vesselId,
      duration: preset.duration,
      timeSlot: slot,
      adults: preset.adults,
      minors: preset.minors,
      extras: preset.extras,
    });
    scrollToSection('reservas');
  };

  const handleExecuteAgentActions = (actions: AgentAction[]) => {
    for (const act of actions) {
      if (act.type === 'switch_brand_mode') {
        const mode = act.payload.mode === 'despedidas' ? 'despedidas' : 'catamaran';
        setBrand(mode);
        setAtmosphere(mode === 'despedidas' ? 'sunset' : 'afternoon');
        setBookingInput((prev) => ({ ...prev, brand: mode }));
      } else if (act.type === 'configure_booking_quote' || act.type === 'recommend_best_pack') {
        const nextPayload = act.payload as unknown as Partial<BookingInput>;
        if (nextPayload.brand === 'despedidas' || nextPayload.brand === 'catamaran') {
          setBrand(nextPayload.brand);
        }
        updateBookingInput(nextPayload);
        scrollToSection('reservas');
      } else if (act.type === 'focus_nautical_route') {
        const routeId = String(act.payload.routeId || ROUTES_ITINERARIES[0].id);
        setActiveRouteId(routeId);
        scrollToSection('cartografia');
      } else if (act.type === 'open_vessel_sheet') {
        const vesselId = String(act.payload.vesselId || '');
        if (vesselId) setDossierVesselId(vesselId);
      } else if (act.type === 'open_gallery_spotlight') {
        const photoId = String(act.payload.photoId || '');
        if (photoId) {
          setActiveGalleryPhotoId(photoId);
          scrollToSection('galeria');
        }
      } else if (act.type === 'prepare_whatsapp_quote') {
        const summaryText = String(act.payload.summaryText || '');
        if (summaryText) {
          setBookingInput((prev) => ({ ...prev, notes: summaryText }));
          scrollToSection('reservas');
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div role="note" style={{background:"#f6d79d",color:"#182f39",padding:"12px",textAlign:"center"}}>LABORATORIO PRIVADO · Datos y precios ilustrativos · No se procesan reservas, pagos ni consultas IA.</div>
      <TopBar
        brand={brand}
        locale={locale}
        onOpenOps={() => setOpsOpen(true)}
        onScrollToBooking={() => scrollToSection('reservas')}
      />

      <main ref={mainContentRef} className="flex-1">
        <HeroSection
          brand={brand}
          locale={locale}
          gpuQuality={gpuQuality}
          atmosphere={atmosphere}
          vessels={vessels}
          settings={settings}
          bookingInput={bookingInput}
          onChangeBrand={handleBrandChange}
          onChangeLocale={setLocale}
          onChangeGpuQuality={setGpuQuality}
          onChangeAtmosphere={handleAtmosphereChange}
          onQuickSearchChange={updateBookingInput}
          onQuickSearchSubmit={() => scrollToSection('reservas')}
          onApplyPreset={handleApplyPreset}
          onOpenAiConcierge={() => setAiOpen(true)}
        />

        <FleetSection
          brand={brand}
          locale={locale}
          vessels={vessels}
          settings={settings}
          currentGuests={bookingInput.adults + bookingInput.minors}
          selectedDossierVesselId={dossierVesselId}
          onOpenDossier={setDossierVesselId}
          onSelectVesselForBooking={(vesselId) => {
            updateBookingInput({ vesselId });
            scrollToSection('reservas');
          }}
        />

        <GallerySection
          brand={brand}
          locale={locale}
          activePhotoId={activeGalleryPhotoId}
          onSelectPhotoId={setActiveGalleryPhotoId}
          onOpenVesselDossier={(vesselId) => setDossierVesselId(vesselId)}
          onReserveFromPhoto={(vesselId, photoBrand) => {
            if (photoBrand === 'despedidas' || photoBrand === 'catamaran') {
              setBrand(photoBrand);
            }
            updateBookingInput({
              vesselId,
              brand: photoBrand === 'both' ? brand : photoBrand,
            });
            scrollToSection('reservas');
          }}
        />

        <NauticalMapSection
          brand={brand}
          locale={locale}
          activeRouteId={activeRouteId}
          onSelectRoute={setActiveRouteId}
          onApplyRoute={(_routeId, portId, vesselId) => {
            const port = BOARDING_PORTS.find((p) => p.id === portId) || BOARDING_PORTS[0];
            updateBookingInput({
              portId,
              timeSlot: port.schedules[0],
              vesselId,
            });
            scrollToSection('reservas');
          }}
        />

        <ExperiencesAndComparator
          brand={brand}
          locale={locale}
          onSwitchBrand={handleBrandChange}
          onSelectExperience={(patch) => {
            updateBookingInput(patch);
            scrollToSection('reservas');
          }}
        />

        <BookingConfigurator
          brand={brand}
          locale={locale}
          vessels={vessels}
          bookings={bookings}
          settings={settings}
          input={bookingInput}
          onChange={updateBookingInput}
          onCreatedBooking={(newBooking) => {
            setBookings((prev) => [newBooking, ...prev]);
          }}
          onOpenProforma={setProformaBooking}
        />
      </main>

      <LegalAndCookieBar
        brand={brand}
        locale={locale}
        settings={settings}
        onBannerVisibleChange={setCookieBannerVisible}
      />

      <OperationsPortalModal
        open={opsOpen}
        locale={locale}
        vessels={vessels}
        bookings={bookings}
        settings={settings}
        onClose={() => setOpsOpen(false)}
        onRefreshState={fetchServerState}
        onOpenProforma={(b) => {
          setOpsOpen(false);
          setProformaBooking(b);
        }}
      />

      <ProformaModal
        booking={proformaBooking}
        locale={locale}
        settings={settings}
        onClose={() => setProformaBooking(null)}
      />

      <AiConciergeDrawer
        open={aiOpen}
        brand={brand}
        locale={locale}
        currentBooking={bookingInput}
        cookieBannerVisible={cookieBannerVisible}
        onOpenChange={setAiOpen}
        onExecuteActions={handleExecuteAgentActions}
      />
    </div>
  );
}
