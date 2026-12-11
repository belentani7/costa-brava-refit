import React, { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { UI_TEXT } from '../lib/i18n';
import type {
  AgentAction,
  BookingInput,
  BrandMode,
  ChatMessage,
  LocaleCode,
} from '../lib/types';

interface AiConciergeDrawerProps {
  open: boolean;
  brand: BrandMode;
  locale: LocaleCode;
  currentBooking: BookingInput;
  cookieBannerVisible?: boolean;
  onOpenChange: (open: boolean) => void;
  onExecuteActions: (actions: AgentAction[]) => void;
}

const INITIAL_GREETING: Record<LocaleCode, string> = {
  es: 'Hola, soy Núria de coordinación en Costa Brava. Cuéntame cuántas personas sois, qué puerto preferís (Lloret, Blanes, Fenals o Tossa) y si buscáis travesía tranquila o ambiente de despedida; puedo configurarte el presupuesto en vivo al instante.',
  ca: 'Hola, soc la Núria de coordinació a la Costa Brava. Explica’m quantes persones sou, quin port preferiu (Lloret, Blanes, Fenals o Tossa) i quin ambient busqueu; et puc configurar el pressupost al moment.',
  en: 'Hi, I am Núria from our Costa Brava coordination desk. Tell me your group size, preferred pier (Lloret, Blanes, Fenals, or Tossa), and vibe—I can configure your quote and highlight routes right on the page.',
  fr: 'Bonjour, je suis Núria de la coordination Costa Brava. Indiquez-moi votre effectif, votre port (Lloret, Blanes, Fenals ou Tossa) et l’ambiance souhaitée pour configurer votre devis en direct.',
  de: 'Hallo, ich bin Núria von der Costa-Brava-Koordination. Nenne mir Personenanzahl, Hafen (Lloret, Blanes, Fenals oder Tossa) und Wunschformat – ich konfiguriere dein Angebot live.',
  it: 'Ciao, sono Núria del coordinamento Costa Brava. Dimmi quanti siete, il porto preferito (Lloret, Blanes, Fenals o Tossa) e lo stile di uscita per preparare subito il preventivo.',
  pt: 'Olá, sou a Núria da coordenação Costa Brava. Diga-me quantas pessoas são, o porto preferido (Lloret, Blanes, Fenals ou Tossa) e o estilo do passeio para montar seu orçamento ao vivo.',
  nl: 'Hoi, ik ben Núria van de Costa Brava-coördinatie. Vertel met hoeveel personen jullie zijn, welke haven (Lloret, Blanes, Fenals of Tossa) en welke sfeer jullie zoeken.',
  ru: 'Здравствуйте! Я Нурия из службы координации на Коста-Браве. Напишите, сколько вас человек, какой порт удобнее (Льорет, Бланес, Феналс или Тосса) и какой формат отдыха вам ближе — я сразу настрою расчёт и покажу маршруты.',
  pl: 'Cześć, jestem Núria z koordynacji rejsów na Costa Brava. Napisz, ile osób płynie, który port preferujecie (Lloret, Blanes, Fenals czy Tossa) i jaki charakter rejsu Was interesuje — od razu przygotuję kalkulację.',
};

function getQuickStarters(locale: LocaleCode, brand: BrandMode): string[] {
  if (locale === 'ru') {
    return brand === 'despedidas'
      ? [
          'Нас 14 друзей в Льорете с диджеем и открытым баром',
          'Посоветуй лучший пакет для мальчишника на 16 человек',
          'Покажи фото палубы и бухт в галерее',
        ]
      : [
          'Семейная прогулка из Бланеса (4 взрослых, 2 детей)',
          'Покажи маршрут Льорет → Тосса на морской карте',
          'В чём разница между тарифом 48 € и 50 €?',
        ];
  }
  if (locale === 'pl') {
    return brand === 'despedidas'
      ? [
          '14 znajomych z Lloret z DJ-em i open barem',
          'Poleć najlepszy pakiet na wieczór panieński dla 15 osób',
          'Pokaż zdjęcia pokładu i zatok w galerii',
        ]
      : [
          'Rodzinny rejs z Blanes (4 dorosłych, 2 dzieci)',
          'Pokaż trasę Lloret → Tossa na mapie morskiej',
          'Skąd różnica między stawką 48 € a 50 €?',
        ];
  }
  if (locale === 'en') {
    return brand === 'despedidas'
      ? [
          '14 friends for a party cruise in Lloret with DJ & open bar',
          'Recommend the best birthday pack for 16 guests',
          'Open the sunset deck & cove gallery',
        ]
      : [
          'Family cruise from Blanes (4 adults, 2 kids)',
          'Show Lloret → Cala Canyelles → Tossa route on map',
          'Why do older notes mention €48 vs €50?',
        ];
  }
  return brand === 'despedidas'
    ? [
        'Somos 14 amigos para una despedida en Lloret con DJ y barra libre',
        'Recomiéndame el mejor pack para 16 personas en despedida',
        'Ver fotos del party boat y calas en la galería',
      ]
    : [
        'Somos 4 adultos y 2 niños desde Blanes este sábado',
        'Ver la ruta Lloret → Cala Canyelles → Tossa en el mapa',
        '¿Qué diferencia hay entre la tarifa de 48 € y 50 €?',
      ];
}

export const AiConciergeDrawer: React.FC<AiConciergeDrawerProps> = ({
  open,
  brand,
  locale,
  currentBooking,
  cookieBannerVisible = false,
  onOpenChange,
  onExecuteActions,
}) => {
  const t = UI_TEXT[locale];
  const isDespedidas = brand === 'despedidas';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-greeting',
      role: 'assistant',
      text: INITIAL_GREETING[locale],
      timestamp: new Date().toISOString(),
      proactiveSuggestions: getQuickStarters(locale, brand),
    },
  ]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'init-greeting') {
        return [
          {
            ...prev[0],
            text: INITIAL_GREETING[locale],
            proactiveSuggestions: getQuickStarters(locale, brand),
          },
        ];
      }
      return prev;
    });
  }, [brand, locale]);

  useEffect(() => {
    if (!open || !scrollContainerRef.current) return;
    scrollContainerRef.current.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, typing, open]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || typing) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft('');
    setTyping(true);

    try {
      const res = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          locale,
          brand,
          currentBooking,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'El asistente náutico no está disponible en este momento.');
        setTyping(false);
        return;
      }

      const cadence = Math.min(650, Math.max(220, Number(data.typingCadenceMs) || 350));
      await new Promise((resolve) => window.setTimeout(resolve, cadence));

      if (Array.isArray(data.actions) && data.actions.length > 0) {
        onExecuteActions(data.actions);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
        actions: data.actions,
        proactiveSuggestions: data.proactiveSuggestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setErrorMsg('No pudimos conectar con el servicio de asistencia náutica.');
    } finally {
      setTyping(false);
    }
  };

  return (
    <>
      {/* Floating Launcher (Shown after scrolling past Hero so Hero stays clean and unobstructed) */}
      {!open && !cookieBannerVisible && scrolledPastHero && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label={t.aiLauncher}
          className={`no-print fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold shadow-xl transition-all hover:-translate-y-0.5 sm:bottom-6 sm:right-6 cursor-pointer min-h-[44px] ${
            isDespedidas
              ? 'bg-[#FF674D] text-white hover:bg-[#ff5235]'
              : 'bg-[#061C2B] text-white border border-[#49C9C4]/50 hover:bg-[#087D91]'
          }`}
        >
          <MessageSquare className="h-4 w-4 text-[#49C9C4]" />
          <span>{t.aiLauncher}</span>
        </button>
      )}

      {/* Slide-over Assistant Drawer */}
      {open && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-drawer-title"
          className="no-print fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#10232D]/15 bg-white text-[#10232D] shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#10232D]/10 bg-[#061C2B] px-5 py-4 text-white">
            <div>
              <p className="text-xs font-mono text-[#49C9C4]">{t.aiSubtitle}</p>
              <h2 id="ai-drawer-title" className="font-serif text-xl font-bold">
                {t.aiLauncher}
              </h2>
            </div>
            <button
              type="button"
              aria-label="Cerrar asistente náutico"
              onClick={() => onOpenChange(false)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Conversation Stream */}
          <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto bg-[#F7F5EF]/60 p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#061C2B] text-white'
                      : 'border border-[#10232D]/10 bg-white text-[#10232D]'
                  }`}
                >
                  <p className="whitespace-pre-line">
                    {msg.text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((segment, i) => {
                      if (segment.startsWith('**') && segment.endsWith('**')) {
                        return <strong key={i}>{segment.slice(2, -2)}</strong>;
                      }
                      if (segment.startsWith('*') && segment.endsWith('*')) {
                        return <em key={i}>{segment.slice(1, -1)}</em>;
                      }
                      return segment;
                    })}
                  </p>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-[#10232D]/10 pt-2.5">
                      {msg.actions.map((act, idx) => (
                        <div
                          key={`${act.type}-${idx}`}
                          className="flex items-center gap-1.5 text-xs font-medium text-[#087D91]"
                        >
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          <span>{act.label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {msg.role === 'assistant' &&
                  msg.proactiveSuggestions &&
                  msg.proactiveSuggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.proactiveSuggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => sendMessage(sug)}
                          className="rounded-lg border border-[#10232D]/15 bg-white px-2.5 py-1.5 text-left text-xs text-[#10232D]/85 hover:border-[#087D91] cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {typing && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#10232D]/10 bg-white px-4 py-2.5 text-xs text-[#10232D]/70">
                <span>Núria está escribiendo...</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-[#FF674D]/50 bg-[#FF674D]/10 p-3 text-xs text-[#10232D]"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="flex items-center gap-2 border-t border-[#10232D]/10 bg-white p-3"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.aiPlaceholder}
              className="min-h-[44px] flex-1 rounded-lg border border-[#10232D]/20 px-3 text-sm focus:border-[#087D91] focus:outline-none"
            />
            <button
              type="submit"
              disabled={typing || !draft.trim()}
              aria-label={t.aiSend}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#061C2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#087D91] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{t.aiSend}</span>
            </button>
          </form>
        </aside>
      )}
    </>
  );
};
