import fs from 'node:fs';
import path from 'node:path';
import {
  BOARDING_PORTS,
  DEFAULT_SITE_SETTINGS,
  INITIAL_VESSELS,
} from '../lib/catalog.ts';
import { calculateQuote, detectBookingConflict } from '../lib/pricing.ts';
import type {
  BookingInput,
  BookingRecord,
  SiteSettings,
  Vessel,
  VesselStatus,
} from '../lib/types.ts';

interface PersistedData {
  vessels: Record<string, VesselStatus>;
  settings: SiteSettings;
  bookings: BookingRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createSeedData(): PersistedData {
  return { vessels: {}, settings: { ...DEFAULT_SITE_SETTINGS }, bookings: [] };
}

function readStore(): PersistedData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const seed = createSeedData();
      fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2), 'utf8');
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as PersistedData;
    return {
      vessels: parsed.vessels || {},
      settings: { ...DEFAULT_SITE_SETTINGS, ...(parsed.settings || {}) },
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
    };
  } catch {
    return createSeedData();
  }
}

function writeStore(data: PersistedData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

export function getPublicState(): {
  vessels: Vessel[];
  settings: SiteSettings;
  bookings: BookingRecord[];
} {
  const data = readStore();
  const vessels = INITIAL_VESSELS.map((v) => ({
    ...v,
    status: data.vessels[v.id] || v.status,
  }));
  return {
    vessels,
    settings: data.settings,
    bookings: [],
  };
}

export function createBookingRecord(input: BookingInput): {
  ok: true;
  booking: BookingRecord;
} | {
  ok: false;
  error: string;
  statusCode: number;
} {
  const data = readStore();
  const vesselBase = INITIAL_VESSELS.find((v) => v.id === input.vesselId);
  if (!vesselBase) {
    return { ok: false, error: 'Embarcación no encontrada.', statusCode: 400 };
  }
  const vesselStatus = data.vessels[vesselBase.id] || vesselBase.status;
  if (vesselStatus !== 'available') {
    return {
      ok: false,
      error: `${vesselBase.name} está temporalmente en mantenimiento. Selecciona otra embarcación disponible.`,
      statusCode: 409,
    };
  }

  const port = BOARDING_PORTS.find((p) => p.id === input.portId);
  if (!port) {
    return { ok: false, error: 'Puerto de embarque inválido.', statusCode: 400 };
  }

  if (!input.clientName?.trim() || !input.clientEmail?.trim() || !input.clientPhone?.trim()) {
    return {
      ok: false,
      error: 'Nombre completo, correo electrónico y teléfono son obligatorios.',
      statusCode: 400,
    };
  }

  const quote = calculateQuote(input, { ...vesselBase, status: vesselStatus }, data.settings);
  if (quote.capacityExceeded) {
    return {
      ok: false,
      error: `La capacidad máxima de ${vesselBase.name} es de ${vesselBase.maxGuests} pasajeros.`,
      statusCode: 400,
    };
  }

  if (input.bookingKind !== 'inquiry') {
    const conflict = detectBookingConflict(data.bookings, input.vesselId, input.date, input.timeSlot);
    if (conflict) {
      return {
        ok: false,
        error: `Conflicto de horario: ${vesselBase.name} ya tiene una reserva (${conflict.id}) el ${input.date} a las ${input.timeSlot}.`,
        statusCode: 409,
      };
    }
  }

  const prefix = input.brand === 'despedidas' ? 'DC' : 'CB';
  const ref = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const record: BookingRecord = {
    ...input,
    id: ref,
    vesselName: vesselBase.name,
    portName: port.name,
    totalGuests: quote.totalGuests,
    totalEstimate: quote.totalEstimate,
    depositAmount: quote.depositAmount,
    status: input.bookingKind === 'confirmed' ? 'confirmed' : 'pending_review',
    createdAt: new Date().toISOString(),
  };

  data.bookings.unshift(record);
  writeStore(data);
  return { ok: true, booking: record };
}

export function updateBookingStatus(
  id: string,
  patch: { status?: BookingRecord['status']; adults?: number }
): BookingRecord | null {
  const data = readStore();
  const idx = data.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const target = data.bookings[idx];
  if (patch.status) {
    target.status = patch.status;
  }
  if (typeof patch.adults === 'number' && patch.adults >= 1) {
    const vessel = INITIAL_VESSELS.find((v) => v.id === target.vesselId) || INITIAL_VESSELS[0];
    const boundedAdults = Math.min(vessel.maxGuests - target.minors, Math.max(1, patch.adults));
    target.adults = boundedAdults;
    const quote = calculateQuote(target, vessel, data.settings);
    target.totalGuests = quote.totalGuests;
    target.totalEstimate = quote.totalEstimate;
    target.depositAmount = quote.depositAmount;
  }
  data.bookings[idx] = target;
  writeStore(data);
  return target;
}

export function toggleVesselStatus(id: string, status: VesselStatus): VesselStatus | null {
  const exists = INITIAL_VESSELS.some((v) => v.id === id);
  if (!exists) return null;
  const data = readStore();
  data.vessels[id] = status;
  writeStore(data);
  return status;
}

export function updateSiteSettings(patch: Partial<SiteSettings>): SiteSettings {
  const data = readStore();
  const next: SiteSettings = {
    ...data.settings,
    ...(typeof patch.sharedAdultFare === 'number' && patch.sharedAdultFare > 0
      ? { sharedAdultFare: patch.sharedAdultFare }
      : {}),
    ...(typeof patch.sharedMinorFare === 'number' && patch.sharedMinorFare > 0
      ? { sharedMinorFare: patch.sharedMinorFare }
      : {}),
    ...(typeof patch.whatsappNumber === 'string' && patch.whatsappNumber.trim()
      ? { whatsappNumber: patch.whatsappNumber.trim() }
      : {}),
    ...(typeof patch.officialBookingEngineUrl === 'string' && patch.officialBookingEngineUrl.trim()
      ? { officialBookingEngineUrl: patch.officialBookingEngineUrl.trim() }
      : {}),
    ...(typeof patch.bookingProviderName === 'string' && patch.bookingProviderName.trim()
      ? { bookingProviderName: patch.bookingProviderName.trim() }
      : {}),
    ...(typeof patch.weatherAdvisory === 'string' && patch.weatherAdvisory.trim()
      ? { weatherAdvisory: patch.weatherAdvisory.trim() }
      : {}),
    ...(typeof patch.historicalReferenceNote === 'string' && patch.historicalReferenceNote.trim()
      ? { historicalReferenceNote: patch.historicalReferenceNote.trim() }
      : {}),
  };
  data.settings = next;
  writeStore(data);
  return next;
}
