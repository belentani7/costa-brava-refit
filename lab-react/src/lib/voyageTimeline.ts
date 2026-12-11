import type { BoardingPort, BookingInput, BrandMode, DurationKey, LocaleCode } from './types.ts';

export type AtmosphereMode = 'morning' | 'afternoon' | 'sunset';

export interface VoyagePreset {
  id: string;
  brand: BrandMode;
  atmosphere: AtmosphereMode;
  portId: string;
  vesselId: string;
  duration: DurationKey;
  adults: number;
  minors: number;
  extras: BookingInput['extras'];
  label: Record<LocaleCode, string>;
  subtitle: Record<LocaleCode, string>;
}

export interface TimelineStop {
  offsetLabel: string;
  clockLabel: string;
  title: string;
  detail: string;
}

export const VOYAGE_PRESETS: VoyagePreset[] = [
  {
    id: 'preset-family-coves',
    brand: 'catamaran',
    atmosphere: 'morning',
    portId: 'lloret',
    vesselId: 'lady-joana',
    duration: 'shared_3h',
    adults: 4,
    minors: 2,
    extras: {
      catering: true,
      openBar: false,
      djSound: false,
      waterToys: false,
      transfer: false,
    },
    label: {
      es: 'Familia & Calas (6 pax)',
      ca: 'Família & Cales (6 pax)',
      en: 'Family & Coves (6 pax)',
      fr: 'Famille & Criques (6 pax)',
      de: 'Familie & Buchten (6 Pax)',
      it: 'Famiglia & Cale (6 pax)',
      pt: 'Família & Enseadas (6 pax)',
      nl: 'Gezin & Baaien (6 pax)',
      ru: 'Семья и бухты (6 чел.)',
      pl: 'Rodzina i Zatoki (6 os.)',
    },
    subtitle: {
      es: 'Lloret → Cala Canyelles · 3 h · Pica-pica',
      ca: 'Lloret → Cala Canyelles · 3 h · Pica-pica',
      en: 'Lloret → Cala Canyelles · 3h · Snacks',
      fr: 'Lloret → Cala Canyelles · 3 h · Tapas',
      de: 'Lloret → Cala Canyelles · 3 Std. · Snacks',
      it: 'Lloret → Cala Canyelles · 3 h · Snack',
      pt: 'Lloret → Cala Canyelles · 3 h · Petiscos',
      nl: 'Lloret → Cala Canyelles · 3 u · Hapjes',
      ru: 'Льорет → Кала-Каньельес · 3 ч',
      pl: 'Lloret → Cala Canyelles · 3 godz.',
    },
  },
  {
    id: 'preset-sunset-party',
    brand: 'despedidas',
    atmosphere: 'sunset',
    portId: 'lloret',
    vesselId: 'sensation-iii',
    duration: 'sunset_2h',
    adults: 14,
    minors: 0,
    extras: {
      catering: false,
      openBar: true,
      djSound: true,
      waterToys: false,
      transfer: false,
    },
    label: {
      es: 'Despedida Sunset DJ (14 pax)',
      ca: 'Comiat Sunset DJ (14 pax)',
      en: 'Sunset DJ Party (14 pax)',
      fr: 'EVG/EVJF Sunset DJ (14 pax)',
      de: 'Sunset DJ Party (14 Pax)',
      it: 'Festa Sunset DJ (14 pax)',
      pt: 'Despedida Sunset DJ (14 pax)',
      nl: 'Sunset DJ Feest (14 pax)',
      ru: 'Вечеринка Sunset DJ (14 чел.)',
      pl: 'Impreza Sunset DJ (14 os.)',
    },
    subtitle: {
      es: '18:00 Sunset · Barra Libre + DJ',
      ca: '18:00 Sunset · Barra Lliure + DJ',
      en: '18:00 Sunset · Open Bar + DJ',
      fr: '18:00 Sunset · Open Bar + DJ',
      de: '18:00 Sunset · Open Bar + DJ',
      it: '18:00 Sunset · Open Bar + DJ',
      pt: '18:00 Sunset · Open Bar + DJ',
      nl: '18:00 Sunset · Open Bar + DJ',
      ru: '18:00 Закат · Open Bar + DJ',
      pl: '18:00 Zachód · Open Bar + DJ',
    },
  },
  {
    id: 'preset-private-sail',
    brand: 'catamaran',
    atmosphere: 'afternoon',
    portId: 'blanes',
    vesselId: 'bluesail-private',
    duration: 'half_day',
    adults: 10,
    minors: 0,
    extras: {
      catering: true,
      openBar: false,
      djSound: false,
      waterToys: true,
      transfer: false,
    },
    label: {
      es: 'Vela Privada + SUP (10 pax)',
      ca: 'Vela Privada + SUP (10 pax)',
      en: 'Private Sail + SUP (10 pax)',
      fr: 'Voile Privée + Paddle (10 pax)',
      de: 'Privatsegeln + SUP (10 Pax)',
      it: 'Vela Privata + SUP (10 pax)',
      pt: 'Vela Privada + SUP (10 pax)',
      nl: 'Privé Zeilen + SUP (10 pax)',
      ru: 'Приватный парус + SUP (10 чел.)',
      pl: 'Prywatny Rejs + SUP (10 os.)',
    },
    subtitle: {
      es: 'Blanes → Santa Cristina · 4 h exclusivos',
      ca: 'Blanes → Santa Cristina · 4 h exclusives',
      en: 'Blanes → Santa Cristina · 4h exclusive',
      fr: 'Blanes → Santa Cristina · 4 h exclusives',
      de: 'Blanes → Santa Cristina · 4 Std. exklusiv',
      it: 'Blanes → Santa Cristina · 4 h esclusive',
      pt: 'Blanes → Santa Cristina · 4 h exclusivas',
      nl: 'Blanes → Santa Cristina · 4 u exclusief',
      ru: 'Бланес → Санта-Кристина · 4 ч',
      pl: 'Blanes → Santa Cristina · 4 godz.',
    },
  },
  {
    id: 'preset-school-mice',
    brand: 'catamaran',
    atmosphere: 'morning',
    portId: 'tossa',
    vesselId: 'corporate-flotilla',
    duration: 'full_day',
    adults: 45,
    minors: 0,
    extras: {
      catering: true,
      openBar: false,
      djSound: false,
      waterToys: true,
      transfer: true,
    },
    label: {
      es: 'Empresas & Colegios (45 pax)',
      ca: 'Empreses & Escoles (45 pax)',
      en: 'Corporate & Schools (45 pax)',
      fr: 'Entreprises & Écoles (45 pax)',
      de: 'Firmen & Schulen (45 Pax)',
      it: 'Aziende & Scuole (45 pax)',
      pt: 'Empresas & Escolas (45 pax)',
      nl: 'Bedrijven & Scholen (45 pax)',
      ru: 'Корпоратив / Школа (45 чел.)',
      pl: 'Firmy i Szkoły (45 os.)',
    },
    subtitle: {
      es: 'Día completo · Catering + Transfer',
      ca: 'Dia complet · Càtering + Transfer',
      en: 'Full day · Catering + Transfer',
      fr: 'Journée · Traiteur + Transfert',
      de: 'Ganztag · Catering + Transfer',
      it: 'Intera giornata · Catering + Transfer',
      pt: 'Dia inteiro · Catering + Transfer',
      nl: 'Hele dag · Catering + Transfer',
      ru: 'Полный день · Кейтеринг + Трансфер',
      pl: 'Cały dzień · Catering + Transfer',
    },
  },
];

function parseSlotMinutes(timeSlot: string): number {
  const match = timeSlot.match(/(\d{1,2}):(\d{2})/);
  if (!match) return 10 * 60 + 30;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getDurationTotalMinutes(duration: DurationKey): number {
  switch (duration) {
    case 'sunset_2h':
      return 120;
    case 'shared_3h':
      return 180;
    case 'half_day':
      return 240;
    case 'full_day':
      return 480;
    case 'weekend':
      return 360;
  }
}

export function buildVoyageTimeline(
  port: BoardingPort,
  timeSlot: string,
  duration: DurationKey,
  extras: BookingInput['extras']
): TimelineStop[] {
  const startMin = parseSlotMinutes(timeSlot);
  const totalMin = getDurationTotalMinutes(duration);
  const swimStart = Math.round(totalMin * 0.35);
  const returnStart = Math.round(totalMin * 0.72);

  return [
    {
      offsetLabel: '-20 min',
      clockLabel: formatClock(startMin - 20),
      title: `Check-in en ${port.name}`,
      detail: `${port.pierLabel}. Validación de lista y embarque asistido.`,
    },
    {
      offsetLabel: '00:00',
      clockLabel: formatClock(startMin),
      title: 'Zarpe y navegación costera',
      detail: extras.djSound
        ? 'Izado de velas, sesión musical a bordo y recorrido frente a acantilados.'
        : 'Izado de velas y travesía panorámica entre calas de la Costa Brava.',
    },
    {
      offsetLabel: `+${swimStart} min`,
      clockLabel: formatClock(startMin + swimStart),
      title: 'Fondeo en cala resguardada',
      detail: [
        'Parada de baño con escalera en popa',
        extras.waterToys ? 'SUP y snorkel desplegados' : null,
        extras.catering ? 'Servicio de barbacoa / catering a bordo' : null,
        extras.openBar ? 'Barra libre activa' : null,
      ]
        .filter(Boolean)
        .join(' · '),
    },
    {
      offsetLabel: `+${returnStart} min`,
      clockLabel: formatClock(startMin + returnStart),
      title: 'Rumbo de regreso a puerto',
      detail:
        duration === 'sunset_2h'
          ? 'Navegación al atardecer con vistas iluminadas de la bahía.'
          : 'Vuelta costera tranquila y desembarque en muelle de origen.',
    },
    {
      offsetLabel: `+${totalMin} min`,
      clockLabel: formatClock(startMin + totalMin),
      title: `Llegada a ${port.name}`,
      detail: extras.transfer
        ? 'Desembarque y enlace con transfer coordinado del grupo.'
        : 'Fin de travesía y desembarque en muelle.',
    },
  ];
}

export function computePerGuestShare(totalEstimate: number, totalGuests: number): number {
  const safeGuests = Math.max(1, Math.floor(totalGuests || 1));
  return Number((totalEstimate / safeGuests).toFixed(2));
}

export function getCoastalRadiusKm(nauticalMiles: number): number {
  return Number((nauticalMiles * 1.852).toFixed(1));
}
