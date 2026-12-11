import {
  type Content,
  type FunctionDeclaration,
  GoogleGenAI,
  ThinkingLevel,
  Type,
} from '@google/genai';
import {
  BOARDING_PORTS,
  EXPERIENCES_CATALOG,
  GALLERY_PHOTOS,
  ROUTES_ITINERARIES,
} from '../lib/catalog.ts';
import { calculateQuote } from '../lib/pricing.ts';
import type {
  AgentAction,
  BookingInput,
  BrandMode,
  DurationKey,
  LocaleCode,
} from '../lib/types.ts';
import { getPublicState } from './store.ts';

const AGENT_TOOLS: FunctionDeclaration[] = [
  {
    name: 'switch_brand_mode',
    description:
      'Switch the active website experience between Catamaran Costa Brava (sailing, families, corporate) and Despedidas Costa Brava (bachelor/bachelorette parties, birthdays, friend groups).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        mode: {
          type: Type.STRING,
          description: 'Target brand experience: "catamaran" or "despedidas".',
        },
      },
      required: ['mode'],
    },
  },
  {
    name: 'configure_booking_quote',
    description:
      'Automatically fill the live booking and quote configurator with the customer parameters and recalculate exact pricing.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        brand: { type: Type.STRING, description: '"catamaran" or "despedidas"' },
        vesselId: {
          type: Type.STRING,
          description: 'One of: "lady-joana", "sensation-iii", "bluesail-private", "corporate-flotilla"',
        },
        portId: {
          type: Type.STRING,
          description: 'Departure port ID: "lloret", "fenals", "blanes", or "tossa"',
        },
        date: {
          type: Type.STRING,
          description: 'YYYY-MM-DD departure date if specified or suggested.',
        },
        adults: { type: Type.INTEGER, description: 'Number of adult passengers.' },
        minors: { type: Type.INTEGER, description: 'Number of minor passengers.' },
        duration: {
          type: Type.STRING,
          description: 'One of: "shared_3h", "sunset_2h", "half_day", "full_day", "weekend"',
        },
        catering: { type: Type.BOOLEAN, description: 'Include onboard catering or BBQ.' },
        openBar: { type: Type.BOOLEAN, description: 'Include open bar package.' },
        djSound: { type: Type.BOOLEAN, description: 'Include private DJ / music setup.' },
        waterToys: { type: Type.BOOLEAN, description: 'Include water activities.' },
      },
      required: ['vesselId', 'portId', 'adults'],
    },
  },
  {
    name: 'focus_nautical_route',
    description:
      'Highlight a specific Costa Brava sailing route on the interactive SVG nautical map.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        routeId: {
          type: Type.STRING,
          description:
            'One of: "lloret-canyelles-tossa", "blanes-santa-cristina-fenals", "sunset-lloret-fenals"',
        },
      },
      required: ['routeId'],
    },
  },
  {
    name: 'open_vessel_sheet',
    description: 'Open the full technical and commercial dossier modal for a catamaran.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        vesselId: {
          type: Type.STRING,
          description: 'One of: "lady-joana", "sensation-iii", "bluesail-private", "corporate-flotilla"',
        },
      },
      required: ['vesselId'],
    },
  },
  {
    name: 'prepare_whatsapp_quote',
    description:
      'Prepare a structured WhatsApp message draft summarizing the client request so they can send it to the coordination desk in one click.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        summaryText: {
          type: Type.STRING,
          description: 'Concise structured summary of the excursion or party request.',
        },
      },
      required: ['summaryText'],
    },
  },
  {
    name: 'open_gallery_spotlight',
    description:
      'Open the visual photo gallery lightbox focused on a specific deck, sunset party, cove, or Mediterranean dining photograph.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description: 'Category filter: "vessels", "party", "coves", or "dining"',
        },
        photoId: {
          type: Type.STRING,
          description:
            'Optional specific photo ID: "gal-catamaran-sailing", "gal-lady-joana", "gal-despedidas-sunset", "gal-sensation-deck", "gal-cala-canyelles", "gal-mediterranean-dining"',
        },
      },
    },
  },
  {
    name: 'recommend_best_pack',
    description:
      'Evaluate occasion, guest count, port, and budget per person to automatically switch brand mode, pick the optimal catamaran & format, and populate the live configurator.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        occasion: {
          type: Type.STRING,
          description: 'One of: "family", "school", "corporate", "party", "birthday"',
        },
        guests: { type: Type.INTEGER, description: 'Total group size' },
        portId: {
          type: Type.STRING,
          description: 'Preferred departure port ID: "lloret", "fenals", "blanes", or "tossa"',
        },
        budgetPerPersonEur: {
          type: Type.INTEGER,
          description: 'Approximate target budget per person in EUR if stated.',
        },
      },
      required: ['occasion', 'guests'],
    },
  },
];

export interface AgentChatRequest {
  message: string;
  history: { role: 'user' | 'assistant'; text: string }[];
  locale: LocaleCode;
  brand: BrandMode;
  currentBooking: BookingInput;
}

export interface AgentChatResponse {
  reply: string;
  actions: AgentAction[];
  proactiveSuggestions: string[];
  typingCadenceMs: number;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemInstruction(locale: LocaleCode, brand: BrandMode): string {
  const { vessels, settings } = getPublicState();
  const vesselSummary = vessels
    .map(
      (v) =>
        `- ${v.name} (id=${v.id}): max ${v.maxGuests} pax, estado=${v.status}, tarifa compartida=${settings.sharedAdultFare} EUR/adulto, privado 4h=${v.privateHalfDayPrice} EUR, 8h=${v.privateFullDayPrice} EUR, puertos=${v.homePorts.join(',')}`
    )
    .join('\n');

  const portSummary = BOARDING_PORTS.map(
    (p) => `- ${p.name} (id=${p.id}): ${p.locality}, salidas ${p.schedules.join(' / ')}`
  ).join('\n');

  const routeSummary = ROUTES_ITINERARIES.map(
    (r) => `- ${r.id}: ${r.waypoints.join(' -> ')} (${r.nauticalMiles} NM, ${r.durationHours})`
  ).join('\n');

  const expSummary = EXPERIENCES_CATALOG.map(
    (e) => `- ${e.id} [${e.brand}]: desde ${e.priceFrom} EUR (${e.pricingUnit}), ${e.minGuests}-${e.maxGuests} pax`
  ).join('\n');

  return `Eres Núria, coordinadora senior de reservas y experiencia náutica de Costa Brava Sailing & Despedidas (Lloret de Mar, Blanes, Platja de Fenals y Tossa de Mar).
Responde SIEMPRE en el idioma activo "${locale}" (soportamos ES, CA, EN, FR, DE, IT, PT, NL, RU, PL) con un tono cálido, humano, empático y preciso, como una coordinadora portuaria real.

REGLAS DE COMPORTAMIENTO HUMANO Y ENTRENAMIENTO OPERATIVO:
1. No suenes robótica ni enumeres listas interminables sin necesidad. Escribe frases naturales con criterio náutico real.
2. Haz una sola pregunta breve y útil si falta un dato clave (fecha aproximada, puerto preferido o si buscan ambiente familiar o fiesta), o actúa directamente ejecutando herramientas cuando el usuario ya dio los datos.
3. VERDAD GEOGRÁFICA ESTRICTA: Operamos exclusivamente en la Costa Brava Sur: Blanes, Platja de Fenals, Lloret de Mar, Cala Canyelles y Tossa de Mar. NUNCA prometas salidas regulares desde Palamós ni Illes Medes (explica amablemente que operamos entre Blanes y Tossa).
4. TEMPORADA Y METEOROLOGÍA: Temporada principal de mayo a octubre. Si hay mala mar o viento fuerte, el capitán tiene la última palabra y se ofrece cambio de fecha sin coste o reembolso íntegro de la señal. Prohibido envases de vidrio y saltar con barco en marcha.
5. TARIFA Y MOTOR DE RESERVAS: Explica la diferencia entre consulta orientativa, solicitud de proforma y pago directo en el motor oficial (${settings.bookingProviderName}, compatible también con FareHarbor / Helisocode). Si preguntan por 48 € vs 50 €, aclara que 48 € es tarifa histórica de temporadas anteriores y ${settings.sharedAdultFare} € adulto (${settings.sharedMinorFare} € menor) es la tarifa vigente 2026.
6. PUENTE DE MARCA: Si alguien entra buscando fiesta/despedida en modo vela, o viceversa, utiliza switch_brand_mode o recommend_best_pack para llevarle a la marca interna correcta sin perder al visitante.
7. AUTOMATIZACIÓN AUTÓNOMA DE 7 HERRAMIENTAS: Usa proactivamente switch_brand_mode, configure_booking_quote, recommend_best_pack, focus_nautical_route, open_vessel_sheet, open_gallery_spotlight y prepare_whatsapp_quote para actualizar la aplicación en tiempo real. Ten en cuenta que recommend_best_pack ya cambia la marca y rellena el configurador automáticamente, así que no la dupliques con configure_booking_quote salvo que debas ajustar un parámetro extra específico.

ESTADO ACTUAL DE LA WEB:
- Modo activo: ${brand}
- Temporada: ${settings.seasonActive}
- Aviso meteo: ${settings.weatherAdvisory}

FLOTA DISPONIBLE:
${vesselSummary}

PUERTOS DE EMBARQUE:
${portSummary}

RUTAS ORIENTATIVAS:
${routeSummary}

EXPERIENCIAS:
${expSummary}

FOTOS EN GALERÍA:
${GALLERY_PHOTOS.map((g) => `- ${g.id} [${g.category}]: ${g.title.es}`).join('\n')}

Cierra con una recomendación breve y útil si aporta valor al grupo.`;
}

function executeAgentTool(
  name: string,
  args: Record<string, unknown>,
  currentBooking: BookingInput
): { result: Record<string, unknown>; action?: AgentAction } {
  const { vessels, settings } = getPublicState();

  if (name === 'switch_brand_mode') {
    const mode = args.mode === 'despedidas' ? 'despedidas' : 'catamaran';
    return {
      result: { ok: true, activeMode: mode },
      action: {
        type: 'switch_brand_mode',
        payload: { mode },
        label: mode === 'despedidas' ? 'Modo Despedidas & Grupos activado' : 'Modo Catamarán Sailing activado',
      },
    };
  }

  if (name === 'configure_booking_quote') {
    const requestedVesselId = String(args.vesselId || currentBooking.vesselId);
    const vessel = vessels.find((v) => v.id === requestedVesselId && v.status === 'available')
      || vessels.find((v) => v.status === 'available')
      || vessels[0];

    const port = BOARDING_PORTS.find((p) => p.id === args.portId)
      || BOARDING_PORTS.find((p) => p.id === currentBooking.portId)
      || BOARDING_PORTS[0];
    const portId = port.id;
    const timeSlot = port.schedules.includes(currentBooking.timeSlot)
      ? currentBooking.timeSlot
      : port.schedules[0];

    const validDurations: DurationKey[] = ['shared_3h', 'sunset_2h', 'half_day', 'full_day', 'weekend'];
    const duration = validDurations.includes(args.duration as DurationKey)
      ? (args.duration as DurationKey)
      : currentBooking.duration;

    const adults = Math.max(1, Math.min(vessel.maxGuests, Number(args.adults) || currentBooking.adults));
    const minors = Math.max(0, Math.min(vessel.maxGuests - adults, Number(args.minors) || 0));
    const brand: BrandMode = args.brand === 'despedidas' ? 'despedidas' : currentBooking.brand;
    const date =
      typeof args.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(args.date)
        ? args.date
        : currentBooking.date;

    const nextInput: BookingInput = {
      ...currentBooking,
      brand,
      vesselId: vessel.id,
      portId,
      date,
      timeSlot,
      duration,
      adults,
      minors,
      extras: {
        catering: typeof args.catering === 'boolean' ? args.catering : currentBooking.extras.catering,
        openBar: typeof args.openBar === 'boolean' ? args.openBar : currentBooking.extras.openBar,
        djSound: typeof args.djSound === 'boolean' ? args.djSound : currentBooking.extras.djSound,
        waterToys: typeof args.waterToys === 'boolean' ? args.waterToys : currentBooking.extras.waterToys,
        transfer: currentBooking.extras.transfer,
      },
    };

    const quote = calculateQuote(nextInput, vessel, settings);
    return {
      result: {
        ok: true,
        vessel: vessel.name,
        portId,
        totalGuests: quote.totalGuests,
        totalEstimateEur: quote.totalEstimate,
        depositEur: quote.depositAmount,
      },
      action: {
        type: 'configure_booking_quote',
        payload: nextInput as unknown as Record<string, unknown>,
        label: `Configurador actualizado: ${vessel.name} (${quote.totalGuests} pax · €${quote.totalEstimate.toFixed(2)})`,
      },
    };
  }

  if (name === 'focus_nautical_route') {
    const route = ROUTES_ITINERARIES.find((r) => r.id === args.routeId) || ROUTES_ITINERARIES[0];
    return {
      result: { ok: true, routeId: route.id, nauticalMiles: route.nauticalMiles },
      action: {
        type: 'focus_nautical_route',
        payload: { routeId: route.id },
        label: `Carta náutica centrada: ${route.waypoints.join(' → ')}`,
      },
    };
  }

  if (name === 'open_vessel_sheet') {
    const vessel = vessels.find((v) => v.id === args.vesselId) || vessels[0];
    return {
      result: { ok: true, vesselName: vessel.name, maxGuests: vessel.maxGuests },
      action: {
        type: 'open_vessel_sheet',
        payload: { vesselId: vessel.id },
        label: `Ficha técnica abierta: ${vessel.name}`,
      },
    };
  }

  if (name === 'prepare_whatsapp_quote') {
    const summaryText = String(args.summaryText || 'Solicitud de información Costa Brava');
    return {
      result: { ok: true, prepared: true },
      action: {
        type: 'prepare_whatsapp_quote',
        payload: { summaryText },
        label: 'Borrador de WhatsApp preparado',
      },
    };
  }

  if (name === 'open_gallery_spotlight') {
    const requestedId = String(args.photoId || '');
    const requestedCategory = String(args.category || '');
    const photo =
      GALLERY_PHOTOS.find((p) => p.id === requestedId) ||
      GALLERY_PHOTOS.find((p) => p.category === requestedCategory) ||
      GALLERY_PHOTOS[0];
    return {
      result: { ok: true, photoId: photo.id, category: photo.category },
      action: {
        type: 'open_gallery_spotlight',
        payload: { photoId: photo.id },
        label: `Galería abierta: ${photo.title.es}`,
      },
    };
  }

  if (name === 'recommend_best_pack') {
    const occasion = String(args.occasion || 'family');
    const guests = Math.max(1, Math.min(200, Number(args.guests) || 10));
    const budget = Number(args.budgetPerPersonEur) || 0;
    const isParty = occasion === 'party' || occasion === 'birthday';
    const nextBrand: BrandMode = isParty ? 'despedidas' : 'catamaran';
    const resolvedPortId = BOARDING_PORTS.some((p) => p.id === args.portId)
      ? String(args.portId)
      : isParty
      ? 'lloret'
      : 'blanes';
    const port = BOARDING_PORTS.find((p) => p.id === resolvedPortId) || BOARDING_PORTS[0];
    const portId = port.id;
    const timeSlot = port.schedules.includes(currentBooking.timeSlot)
      ? currentBooking.timeSlot
      : port.schedules[0];

    let vesselId = 'lady-joana';
    let duration: DurationKey = 'shared_3h';
    if (occasion === 'corporate' || occasion === 'school') {
      vesselId = guests > 45 ? 'corporate-flotilla' : 'lady-joana';
      duration = 'half_day';
    } else if (isParty) {
      if (guests >= 15 && (budget === 0 || budget >= 145)) {
        vesselId = 'sensation-iii';
        duration = 'half_day';
      } else {
        vesselId = 'sensation-iii';
        duration = 'sunset_2h';
      }
    } else if (guests <= 12 && (budget === 0 || budget >= 110)) {
      vesselId = 'bluesail-private';
      duration = 'half_day';
    }

    const vessel =
      vessels.find((v) => v.id === vesselId && v.status === 'available') ||
      vessels.find((v) => v.status === 'available') ||
      vessels[0];

    const nextInput: BookingInput = {
      ...currentBooking,
      brand: nextBrand,
      vesselId: vessel.id,
      portId,
      timeSlot,
      duration,
      adults: Math.min(guests, vessel.maxGuests),
      minors: 0,
      extras: {
        ...currentBooking.extras,
        catering: occasion === 'corporate' || occasion === 'school',
        djSound: isParty,
        openBar: isParty && (budget === 0 || budget >= 85),
      },
    };
    const quote = calculateQuote(nextInput, vessel, settings);
    return {
      result: {
        ok: true,
        recommendedBrand: nextBrand,
        recommendedVessel: vessel.name,
        duration,
        totalEstimateEur: quote.totalEstimate,
        perPersonEur: Number((quote.totalEstimate / Math.max(1, quote.totalGuests)).toFixed(2)),
      },
      action: {
        type: 'recommend_best_pack',
        payload: nextInput as unknown as Record<string, unknown>,
        label: `Pack recomendado: ${vessel.name} (${quote.totalGuests} pax · €${quote.totalEstimate.toFixed(2)})`,
      },
    };
  }

  return { result: { ok: false, error: 'Unknown tool' } };
}

function buildProactiveSuggestions(locale: LocaleCode, brand: BrandMode): string[] {
  if (locale === 'ru') {
    return brand === 'despedidas'
      ? ['14 друзей из Льорета с DJ и открытым баром', 'Подбери лучший пакет для дня рождения на 16 чел.', 'Показать фото заката в галерее']
      : ['Семейный круиз из Бланеса (4 взрослых, 2 детей)', 'Приватный катамаран на 10 человек', 'Показать маршрут Льорет → Тосса на карте'];
  }
  if (locale === 'pl') {
    return brand === 'despedidas'
      ? ['14 znajomych z Lloret z DJ i open barem', 'Poleć pakiet na wieczór panieński dla 15 os.', 'Pokaż zdjęcia pokładu w galerii']
      : ['Rodzinny rejs z Blanes (4 dorosłych, 2 dzieci)', 'Prywatny katamaran dla 10 osób', 'Pokaż trasę Lloret → Tossa na mapie'];
  }
  if (locale === 'en') {
    return brand === 'despedidas'
      ? ['12 friends from Lloret with DJ & Open Bar', 'Recommend best party pack for 16 guests', 'Open gallery deck spotlight']
      : ['Family excursion from Blanes (4 adults, 2 kids)', 'Private catamaran for 10 guests', 'Show Lloret to Tossa nautical route'];
  }
  if (locale === 'fr') {
    return brand === 'despedidas'
      ? ['12 amis à Lloret avec DJ et open bar', 'Meilleure formule EVG pour 16 personnes', 'Voir les photos du pont en galerie']
      : ['Croisière famille depuis Blanes (4 adultes, 2 enfants)', 'Catamaran privé pour 10 personnes', 'Voir la route Lloret → Tossa'];
  }
  if (locale === 'de') {
    return brand === 'despedidas'
      ? ['12 Freunde ab Lloret mit DJ & Open Bar', 'Bestes JGA-Paket für 16 Personen', 'Deckfotos in der Galerie öffnen']
      : ['Familienausflug ab Blanes (4 Erw., 2 Kinder)', 'Privater Katamaran für 10 Gäste', 'Route Lloret → Tossa auf Karte zeigen'];
  }
  if (locale === 'ca') {
    return brand === 'despedidas'
      ? ['12 amics des de Lloret amb DJ i barra lliure', 'Recomanar pack per a comiat de 16 persones', 'Obrir fotos a la galeria']
      : ['Excursió familiar des de Blanes (4 adults, 2 nens)', 'Catamarà privat per a 10 persones', 'Veure ruta Lloret a Tossa'];
  }
  return brand === 'despedidas'
    ? ['Somos 12 amigos desde Lloret con DJ', 'Recomiéndame el mejor pack para 16 personas', 'Ver fotos Sunset en la galería']
    : ['Excursión familiar desde Blanes (4 adultos, 2 niños)', 'Catamarán privado para 10 personas', 'Ver ruta Lloret → Tossa en el mapa'];
}

const PRIMARY_AGENT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_AGENT_MODEL = 'gemini-4-hydrogen';

function formatUpstreamError(err: unknown): Error {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY') || raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return new Error(
      'GEMINI_API_KEY no configurada o no válida en el servidor (revisa Settings > Secrets).'
    );
  }
  if (raw.includes('503') || raw.includes('UNAVAILABLE')) {
    return new Error(
      'Núria está atendiendo un pico puntual de consultas (503). Vuelve a intentarlo en unos segundos o utiliza el configurador y WhatsApp directo.'
    );
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return new Error(
      'Límite temporal de consultas alcanzado (429). Espera unos instantes antes de enviar otro mensaje.'
    );
  }
  return err instanceof Error ? err : new Error(raw);
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  try {
    return await ai.models.generateContent({
      model: PRIMARY_AGENT_MODEL,
      ...params,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('503') || msg.includes('UNAVAILABLE')) {
      await new Promise((r) => setTimeout(r, 350));
      try {
        return await ai.models.generateContent({
          model: PRIMARY_AGENT_MODEL,
          ...params,
        });
      } catch (retryErr) {
        const retryMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
        if (retryMsg.includes('503') || retryMsg.includes('UNAVAILABLE')) {
          return await ai.models.generateContent({
            model: FALLBACK_AGENT_MODEL,
            ...params,
          });
        }
        throw retryErr;
      }
    }
    throw err;
  }
}

export async function runConciergeAgent(req: AgentChatRequest): Promise<AgentChatResponse> {
  const ai = getAiClient();
  const systemInstruction = buildSystemInstruction(req.locale, req.brand);

  const historyContents: Content[] = req.history.slice(-8).map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.text }],
  }));

  const contents: Content[] = [
    ...historyContents,
    { role: 'user', parts: [{ text: req.message }] },
  ];

  let response1;
  try {
    response1 = await generateWithRetry(ai, {
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        tools: [{ functionDeclarations: AGENT_TOOLS }],
      },
    });
  } catch (err) {
    throw formatUpstreamError(err);
  }

  const executedActions: AgentAction[] = [];
  const functionCalls = response1.functionCalls;
  let finalReply = (response1.text || '').trim();

  if (functionCalls && functionCalls.length > 0) {
    const previousContent = response1.candidates?.[0]?.content;
    const responseParts = functionCalls.map((call) => {
      const outcome = executeAgentTool(
        call.name || '',
        (call.args || {}) as Record<string, unknown>,
        req.currentBooking
      );
      if (outcome.action) {
        executedActions.push(outcome.action);
      }
      return {
        functionResponse: {
          id: call.id,
          name: call.name || '',
          response: outcome.result,
        },
      };
    });

    if (previousContent) {
      try {
        const response2 = await generateWithRetry(ai, {
          contents: [
            ...contents,
            previousContent,
            { role: 'user', parts: responseParts },
          ],
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ functionDeclarations: AGENT_TOOLS }],
          },
        });
        finalReply = (
          response2.text ||
          finalReply ||
          'He actualizado la configuración según lo que me comentas.'
        ).trim();
      } catch (err) {
        // Keep executed UI actions even if follow-up verbalization hits a transient limit
        if (executedActions.length > 0) {
          finalReply = executedActions.map((a) => a.label).join(' · ');
        } else {
          throw formatUpstreamError(err);
        }
      }
    }
  }

  if (!finalReply) {
    finalReply = 'Cuéntame cuántas personas sois, desde qué puerto preferís salir (Lloret, Blanes, Fenals o Tossa) y qué fecha tenéis en mente para prepararlo al detalle.';
  }

  // Human-like reading/typing cadence bounded cleanly between 280ms and 650ms
  const typingCadenceMs = Math.min(650, Math.max(280, Math.round(finalReply.length * 1.4)));

  return {
    reply: finalReply,
    actions: executedActions,
    proactiveSuggestions: buildProactiveSuggestions(req.locale, req.brand),
    typingCadenceMs,
  };
}
