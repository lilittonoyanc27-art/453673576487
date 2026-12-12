import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ALL_VOCABULARY, VOCABULARY_BY_EPISODE } from './vocabData';
import {
  FILL_BLANK_BY_EPISODE,
  WHO_SAID_IT_BY_EPISODE,
} from './exercisesData';
import { COMPREHENSION_BY_EPISODE } from './comprehensionData';
import type { EpisodeId } from './types';

type GameType =
  | 'memoria'
  | 'ordena'
  | 'rapida'
  | 'escucha'
  | 'detective'
  | 'desafio';

interface GamesViewProps {
  episodeId: EpisodeId;
  onRecordScore: (
    taskKey: string,
    correct: number,
    total: number,
    points: number
  ) => void;
  onJumpToVideo: (episodeId: EpisodeId, seconds: number) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Randomize correct-answer positions without repeating the previous slot.
function variedOptions<T extends { options: string[] }>(
  questions: T[], getCorrect: (question: T) => string
): T[] {
  let previous = -1;
  return questions.map((question) => {
    const correct = getCorrect(question);
    const wrong = shuffleArray([...new Set(question.options.filter((option) => option !== correct))]);
    const positions = Array.from({ length: wrong.length + 1 }, (_, i) => i);
    const eligible = positions.filter((i) => i !== previous);
    const position = shuffleArray(eligible.length ? eligible : positions)[0];
    wrong.splice(position, 0, correct);
    previous = position;
    return { ...question, options: wrong };
  });
}

const ORDER_SENTENCES = [
  {
    es: 'Necesito hablar con vos',
    hy: 'Ես պետք է քեզ հետ խոսեմ։',
    episodeId: 26 as EpisodeId,
    seconds: 387,
  },
  {
    es: 'Su madre tiene derecho a saber la verdad',
    hy: 'Ձեր մայրն իրավունք ունի իմանալու ճշմարտությունը։',
    episodeId: 26 as EpisodeId,
    seconds: 848,
  },
  {
    es: 'Quiero estar rodeada de gente y sentirme viva',
    hy: 'Ուզում եմ շրջապատված լինել մարդկանցով և ինձ կենդանի զգալ։',
    episodeId: 27 as EpisodeId,
    seconds: 574,
  },
  {
    es: 'Pero yo creía que usted era diferente',
    hy: 'Բայց ես կարծում էի, որ դուք ուրիշ եք։',
    episodeId: 28 as EpisodeId,
    seconds: 892,
  },
  {
    es: 'Las personas valen por lo que son',
    hy: 'Մարդիկ արժևորվում են նրանով, թե ով են։',
    episodeId: 28 as EpisodeId,
    seconds: 902,
  },
  {
    es: 'No podemos quedarnos con los brazos cruzados',
    hy: 'Չենք կարող ձեռքներս ծալած նստել։',
    episodeId: 27 as EpisodeId,
    seconds: 1031,
  },
  {
    es: 'Te juro que me arrepiento de haberte dicho la verdad',
    hy: 'Երդվում եմ՝ զղջում եմ, որ քեզ ճշմարտությունն ասացի։',
    episodeId: 26 as EpisodeId,
    seconds: 1957,
  },
  {
    es: 'Lo más curioso es que le estoy tomando cariño',
    hy: 'Ամենազարմանալին այն է, որ կապվում եմ նրա հետ։',
    episodeId: 28 as EpisodeId,
    seconds: 1960,
  },
];

const LISTEN_ITEMS = [
  {
    es: 'Necesito hablar con vos.',
    hy: 'Ես պետք է քեզ հետ խոսեմ։',
    distractors: [
      'No tengo tiempo para vos.',
      'Quiero volver al convento.',
      'Me voy de vacaciones hoy.',
    ],
    episodeId: 26 as EpisodeId,
    seconds: 387,
  },
  {
    es: 'Su madre tiene derecho a saber la verdad.',
    hy: 'Ձեր մայրն իրավունք ունի իմանալու ճշմարտությունը։',
    distractors: [
      'Su madre quiere viajar a Italia.',
      'Su madre perdió su medicamento.',
      'Su madre no quiere ver a nadie.',
    ],
    episodeId: 26 as EpisodeId,
    seconds: 848,
  },
  {
    es: 'Acepto la invitación. Quiero sentirme viva.',
    hy: 'Ես ընդունում եմ հրավերը։ Ես ուզում եմ ինձ կենդանի զգալ։',
    distractors: [
      'Rechazo la invitación porque estoy cansada.',
      'Prefiero quedarme sola en mi cuarto.',
      'No me gusta vivir en esta mansión.',
    ],
    episodeId: 27 as EpisodeId,
    seconds: 563,
  },
  {
    es: 'Solo cuando tengo que hacer una promesa.',
    hy: 'Միայն երբ խոստում պետք է տամ։',
    distractors: [
      'Solo cuando tengo que ir a la empresa.',
      'Solo cuando voy a jugar al fútbol.',
      'Solo cuando necesito hablar con papá.',
    ],
    episodeId: 27 as EpisodeId,
    seconds: 721,
  },
  {
    es: 'Pero yo creía que usted era diferente.',
    hy: 'Բայց ես կարծում էի, որ դուք ուրիշ եք։',
    distractors: [
      'Pero yo sabía que usted me iba a echar.',
      'Pero yo pensé que usted estaba durmiendo.',
      'Pero yo creía que usted vivía en España.',
    ],
    episodeId: 28 as EpisodeId,
    seconds: 892,
  },
  {
    es: 'Y no por lo que llevan puesto.',
    hy: 'Եվ ոչ թե ըստ այն բանի, թե ինչ են հագել։',
    distractors: [
      'Y no por el dinero que tienen.',
      'Y no por el lugar donde nacieron.',
      'Y no por las palabras que dicen.',
    ],
    episodeId: 28 as EpisodeId,
    seconds: 906,
  },
  {
    es: 'Déjeme ayudarlo, por usted y por él.',
    hy: 'Թույլ տվեք օգնեմ Ձեզ՝ և՛ Ձեր, և՛ նրա համար։',
    distractors: [
      'Déjeme salir temprano esta noche.',
      'Déjeme hablar con la señora Angélica.',
      'Déjeme preparar el café ahora.',
    ],
    episodeId: 28 as EpisodeId,
    seconds: 2348,
  },
  {
    es: 'Me estuviste engañando durante años.',
    hy: 'Դու ինձ տարիներ շարունակ խաբել ես։',
    distractors: [
      'Me estuviste buscando por toda la ciudad.',
      'Me estuviste escribiendo muchas cartas.',
      'Me estuviste esperando en el jardín.',
    ],
    episodeId: 26 as EpisodeId,
    seconds: 1939,
  },
];

export const GamesView: React.FC<GamesViewProps> = ({
  episodeId,
  onRecordScore,
  onJumpToVideo,
}) => {
  const [game, setGame] = useState<GameType>('memoria');

  // ---------- 1. MEMORIA STATE ----------
  interface MemCard {
    uid: string;
    pairId: string;
    lang: 'es' | 'hy';
    text: string;
    matched: boolean;
  }
  const [memCards, setMemCards] = useState<MemCard[]>([]);
  const [memFlipped, setMemFlipped] = useState<string[]>([]);
  const [memScore, setMemScore] = useState(0);
  const [memElapsed, setMemElapsed] = useState(0);
  const [memRevealAll, setMemRevealAll] = useState(false);

  const initMemory = useCallback(() => {
    const pool = shuffleArray(VOCABULARY_BY_EPISODE[episodeId]).slice(0, 6);
    const cards: MemCard[] = shuffleArray(
      pool.flatMap((v) => [
        { uid: `${v.id}-es`, pairId: v.id, lang: 'es' as const, text: v.es, matched: false },
        { uid: `${v.id}-hy`, pairId: v.id, lang: 'hy' as const, text: v.hy, matched: false },
      ])
    );
    setMemCards(cards);
    setMemFlipped([]);
    setMemScore(0);
    setMemElapsed(0);
    setMemRevealAll(false);
  }, [episodeId]);

  useEffect(() => {
    if (game === 'memoria') initMemory();
  }, [game, initMemory]);

  const memAllMatched = memCards.length > 0 && memCards.every((c) => c.matched);

  useEffect(() => {
    if (game !== 'memoria' || memAllMatched || memRevealAll) return;
    const t = window.setInterval(() => setMemElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [game, memAllMatched, memRevealAll]);

  const handleMemFlip = (card: MemCard) => {
    if (memRevealAll || card.matched || memFlipped.includes(card.uid) || memFlipped.length >= 2) {
      return;
    }
    const next = [...memFlipped, card.uid];
    setMemFlipped(next);

    if (next.length === 2) {
      const first = memCards.find((c) => c.uid === next[0]);
      const second = memCards.find((c) => c.uid === next[1]);
      if (first && second && first.pairId === second.pairId && first.lang !== second.lang) {
        const updated = memCards.map((c) =>
          c.pairId === first.pairId ? { ...c, matched: true } : c
        );
        setMemCards(updated);
        setMemFlipped([]);
        const newScore = memScore + 15;
        setMemScore(newScore);
        if (updated.every((c) => c.matched)) {
          onRecordScore(`game_memoria_${episodeId}`, 6, 6, newScore);
        }
      } else {
        setTimeout(() => setMemFlipped([]), 700);
      }
    }
  };

  // ---------- 2. ORDENA LAS PALABRAS STATE ----------
  const [ordIdx, setOrdIdx] = useState(0);
  const [ordAvailable, setOrdAvailable] = useState<{ id: number; word: string }[]>([]);
  const [ordPicked, setOrdPicked] = useState<{ id: number; word: string }[]>([]);
  const [ordScore, setOrdScore] = useState(0);
  const [ordTimer, setOrdTimer] = useState(35);
  const [ordStatus, setOrdStatus] = useState<'playing' | 'correct' | 'wrong' | 'revealed'>('playing');

  const setupOrderRound = useCallback((idx: number) => {
    const item = ORDER_SENTENCES[idx % ORDER_SENTENCES.length];
    const words = item.es.split(' ').map((word, i) => ({ id: i, word }));
    setOrdAvailable(shuffleArray(words));
    setOrdPicked([]);
    setOrdTimer(35);
    setOrdStatus('playing');
  }, []);

  useEffect(() => {
    if (game === 'ordena') {
      setOrdIdx(0);
      setOrdScore(0);
      setupOrderRound(0);
    }
  }, [game, setupOrderRound]);

  useEffect(() => {
    if (game !== 'ordena' || ordStatus !== 'playing') return;
    const t = window.setInterval(() => {
      setOrdTimer((s) => {
        if (s <= 1) {
          setOrdStatus('revealed');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [game, ordStatus]);

  const checkOrder = () => {
    const target = ORDER_SENTENCES[ordIdx % ORDER_SENTENCES.length].es;
    const attempt = ordPicked.map((p) => p.word).join(' ');
    if (attempt === target) {
      setOrdStatus('correct');
      const nextScore = ordScore + 15;
      setOrdScore(nextScore);
      onRecordScore('game_ordena', ordIdx + 1, ORDER_SENTENCES.length, 15);
    } else {
      setOrdStatus('wrong');
    }
  };

  // ---------- 3. TRADUCCIÓN RÁPIDA (15s) ----------
  const [rapRound, setRapRound] = useState(0);
  const [rapScore, setRapScore] = useState(0);
  const [rapTimer, setRapTimer] = useState(15);
  const [rapPicked, setRapPicked] = useState<string | null>(null);
  const [rapRevealed, setRapRevealed] = useState(false);
  const [rapQuestions, setRapQuestions] = useState<
    { es: string; correctHy: string; options: string[] }[]
  >([]);

  const initRapida = useCallback(() => {
    const shuffled = shuffleArray(ALL_VOCABULARY).slice(0, 10);
    const qs = shuffled.map((item) => {
      const distractors = shuffleArray(
        [...new Set(ALL_VOCABULARY.filter((v) => v.hy !== item.hy).map((v) => v.hy))]
      ).slice(0, 3);
      return {
        es: item.es,
        correctHy: item.hy,
        options: [item.hy, ...distractors],
      };
    });
    setRapQuestions(variedOptions(qs, (q) => q.correctHy));
    setRapRound(0);
    setRapScore(0);
    setRapTimer(15);
    setRapPicked(null);
    setRapRevealed(false);
  }, []);

  useEffect(() => {
    if (game === 'rapida') initRapida();
  }, [game, initRapida]);

  useEffect(() => {
    if (game !== 'rapida' || rapPicked !== null || rapRevealed || rapRound >= rapQuestions.length) {
      return;
    }
    const t = window.setInterval(() => {
      setRapTimer((s) => {
        if (s <= 1) {
          setRapRevealed(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [game, rapPicked, rapRevealed, rapRound, rapQuestions.length]);

  // ---------- 4. ESCUCHA Y ADIVINA ----------
  const [lisIdx, setLisIdx] = useState(0);
  const [lisScore, setLisScore] = useState(0);
  const [lisTimer, setLisTimer] = useState(25);
  const [lisPicked, setLisPicked] = useState<string | null>(null);
  const [lisRevealed, setLisRevealed] = useState(false);

  const makeListenOptions = () => variedOptions(
    LISTEN_ITEMS.map((item) => ({ ...item, options: [item.es, ...item.distractors] })),
    (item) => item.es
  );
  const [listenRounds, setListenRounds] = useState(makeListenOptions);
  const lisOptions = listenRounds[lisIdx % listenRounds.length].options;

  const speakLine = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-AR';
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    if (game === 'escucha') {
      setListenRounds(makeListenOptions());
      setLisIdx(0);
      setLisScore(0);
      setLisTimer(25);
      setLisPicked(null);
      setLisRevealed(false);
    }
  }, [game]);

  useEffect(() => {
    if (game !== 'escucha' || lisPicked !== null || lisRevealed) return;
    const t = window.setInterval(() => {
      setLisTimer((s) => {
        if (s <= 1) {
          setLisRevealed(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [game, lisPicked, lisRevealed]);

  // ---------- 5. DETECTIVE DE PALABRAS ----------
  const detectivePool = useMemo(
    () => [
      ...FILL_BLANK_BY_EPISODE[26],
      ...FILL_BLANK_BY_EPISODE[27],
      ...FILL_BLANK_BY_EPISODE[28],
    ],
    []
  );
  const [detList, setDetList] = useState(detectivePool.slice(0, 10));
  const [detIdx, setDetIdx] = useState(0);
  const [detInput, setDetInput] = useState('');
  const [detScore, setDetScore] = useState(0);
  const [detTimer, setDetTimer] = useState(25);
  const [detState, setDetState] = useState<'playing' | 'correct' | 'wrong' | 'revealed'>('playing');

  const initDetective = useCallback(() => {
    setDetList(shuffleArray(detectivePool).slice(0, 10));
    setDetIdx(0);
    setDetInput('');
    setDetScore(0);
    setDetTimer(25);
    setDetState('playing');
  }, [detectivePool]);

  useEffect(() => {
    if (game === 'detective') initDetective();
  }, [game, initDetective]);

  useEffect(() => {
    if (game !== 'detective' || detState !== 'playing') return;
    const t = window.setInterval(() => {
      setDetTimer((s) => {
        if (s <= 1) {
          setDetState('revealed');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [game, detState]);

  // ---------- 6. DESAFÍO FINAL (ALL 3 EPISODES) ----------
  interface FinalQ {
    tag: string;
    promptEs: string;
    promptHy: string;
    options: string[];
    correct: string;
  }

  const buildFinalQuestions = useCallback((): FinalQ[] => {
    const cQs = [
      ...COMPREHENSION_BY_EPISODE[26].slice(0, 2),
      ...COMPREHENSION_BY_EPISODE[27].slice(0, 2),
      ...COMPREHENSION_BY_EPISODE[28].slice(0, 2),
    ].map((q) => ({
      tag: `Comprensión · Cap. ${q.episodeId}`,
      promptEs: q.questionEs,
      promptHy: q.questionHy,
      options: q.options.map((o) => o.es),
      correct: q.options[q.correctIndex].es,
    }));

    const wQs = [
      ...WHO_SAID_IT_BY_EPISODE[26].slice(0, 2),
      ...WHO_SAID_IT_BY_EPISODE[27].slice(0, 2),
      ...WHO_SAID_IT_BY_EPISODE[28].slice(0, 2),
    ].map((w) => ({
      tag: `¿Quién lo dijo? · Cap. ${w.episodeId}`,
      promptEs: `«${w.quoteEs}»`,
      promptHy: w.quoteHy,
      options: w.options,
      correct: w.speaker,
    }));

    return variedOptions(shuffleArray([...cQs, ...wQs]), (q) => q.correct);
  }, []);

  const [finList, setFinList] = useState<FinalQ[]>([]);
  const [finIdx, setFinIdx] = useState(0);
  const [finScore, setFinScore] = useState(0);
  const [finTimer, setFinTimer] = useState(20);
  const [finPicked, setFinPicked] = useState<string | null>(null);
  const [finRevealed, setFinRevealed] = useState(false);

  const initDesafio = useCallback(() => {
    setFinList(buildFinalQuestions());
    setFinIdx(0);
    setFinScore(0);
    setFinTimer(20);
    setFinPicked(null);
    setFinRevealed(false);
  }, [buildFinalQuestions]);

  useEffect(() => {
    if (game === 'desafio') initDesafio();
  }, [game, initDesafio]);

  useEffect(() => {
    if (game !== 'desafio' || finPicked !== null || finRevealed || finIdx >= finList.length) {
      return;
    }
    const t = window.setInterval(() => {
      setFinTimer((s) => {
        if (s <= 1) {
          setFinRevealed(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [game, finPicked, finRevealed, finIdx, finList.length]);

  const gameTabs: { id: GameType; label: string }[] = [
    { id: 'memoria', label: 'Memoria' },
    { id: 'ordena', label: 'Ordena las palabras' },
    { id: 'rapida', label: 'Traducción rápida (15s)' },
    { id: 'escucha', label: 'Escucha y adivina' },
    { id: 'detective', label: 'Detective de palabras' },
    { id: 'desafio', label: 'Desafío final' },
  ];

  return (
    <div className="space-y-6 pb-16">
      <div className="border-b border-[#2B1A17]/12 pb-5 space-y-1">
        <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
          Seis minijuegos con temporizador y puntuación · Capítulos 26, 27 y 28
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
          Juegos interactivos
        </h1>
      </div>

      {/* Game Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#2B1A17]/12 rounded-xl p-1.5">
        {gameTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setGame(t.id)}
            className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              game === t.id
                ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                : 'text-[#5C433D] hover:text-[#2B1A17] hover:bg-[#FAF5EE]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* GAME 1: MEMORIA */}
      {game === 'memoria' && (
        <div className="rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                Memoria · Capítulo {episodeId}
              </h2>
              <p className="text-xs text-[#5C433D]">
                Encuentra cada pareja: palabra en español — traducción al armenio
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#6B1D2F] font-semibold">
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {memElapsed}s
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#2B1A17] font-semibold">
                <Trophy className="w-4 h-4 text-[#C49A45]" />
                {memScore} pts
              </span>
              <button
                type="button"
                onClick={() => setMemRevealAll((r) => !r)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium text-[#5C433D] hover:border-[#6B1D2F] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {memRevealAll ? 'Ocultar' : 'Ver respuesta'}
              </button>
              <button
                type="button"
                onClick={initMemory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] font-sans text-xs font-semibold hover:bg-[#4E1221] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {memAllMatched && (
            <div className="rounded-xl bg-[#2D6A4F]/10 border border-[#2D6A4F] p-4 text-center">
              <p className="font-semibold text-[#1B4332]">
                ¡Excelente! Completaste todas las parejas en {memElapsed} segundos ({memScore} puntos).
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {memCards.map((card) => {
              const visible =
                memRevealAll || card.matched || memFlipped.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleMemFlip(card)}
                  className={`min-h-[104px] p-4 rounded-xl border text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                    card.matched
                      ? 'bg-[#2D6A4F]/10 border-[#2D6A4F] text-[#1B4332]'
                      : visible
                      ? 'bg-[#FAF5EE] border-[#6B1D2F] text-[#2B1A17]'
                      : 'bg-[#6B1D2F] border-[#4E1221] text-[#FAF5EE] hover:bg-[#7E2438]'
                  }`}
                >
                  {visible ? (
                    <>
                      <span className="text-[10px] tracking-wider text-[#9B7528] mb-1">
                        {card.lang === 'es' ? 'ESPAÑOL' : 'ARMENIO'}
                      </span>
                      <span
                        className={`text-sm font-semibold leading-snug ${
                          card.lang === 'hy' ? 'font-hy text-[#6B1D2F]' : ''
                        }`}
                      >
                        {card.text}
                      </span>
                    </>
                  ) : (
                    <span className="font-editorial text-2xl text-[#C49A45]">MB</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 2: ORDENA LAS PALABRAS */}
      {game === 'ordena' && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                Ordena las palabras
              </h2>
              <p className="text-xs text-[#5C433D]">
                Frase {ordIdx + 1} / {ORDER_SENTENCES.length}
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#6B1D2F] font-semibold">
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {ordTimer}s
              </span>
              <span className="font-semibold text-[#2B1A17]">{ordScore} pts</span>
              <button
                type="button"
                onClick={() => {
                  setOrdIdx(0);
                  setOrdScore(0);
                  setupOrderRound(0);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#F3DCE1]/50 border border-[#C47A8A]/35 p-4">
            <p className="text-xs text-[#9B7528] mb-1">Pista en armenio:</p>
            <p className="font-hy text-base font-medium text-[#6B1D2F]">
              {ORDER_SENTENCES[ordIdx % ORDER_SENTENCES.length].hy}
            </p>
          </div>

          {/* Assembled sentence zone */}
          <div className="min-h-[72px] rounded-xl bg-[#FAF5EE] border border-dashed border-[#C49A45] p-4 flex flex-wrap gap-2 items-center">
            {ordPicked.length === 0 ? (
              <span className="text-sm text-[#5C433D]/70">
                Haz clic en las palabras de abajo para construir la frase...
              </span>
            ) : (
              ordPicked.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  disabled={ordStatus !== 'playing'}
                  onClick={() => {
                    setOrdPicked((p) => p.filter((x) => x.id !== tile.id));
                    setOrdAvailable((a) => [...a, tile]);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold cursor-pointer"
                >
                  {tile.word}
                </button>
              ))
            )}
          </div>

          {/* Available word tiles */}
          <div className="flex flex-wrap gap-2">
            {ordAvailable.map((tile) => (
              <button
                key={tile.id}
                type="button"
                disabled={ordStatus !== 'playing'}
                onClick={() => {
                  setOrdAvailable((a) => a.filter((x) => x.id !== tile.id));
                  setOrdPicked((p) => [...p, tile]);
                }}
                className="px-3.5 py-2 rounded-lg bg-white border border-[#2B1A17]/15 text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] cursor-pointer"
              >
                {tile.word}
              </button>
            ))}
          </div>

          {ordStatus !== 'playing' && (
            <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 space-y-1">
              <p className="text-sm font-semibold text-[#2B1A17]">
                {ordStatus === 'correct'
                  ? '¡Excelente! Frase armada correctamente.'
                  : 'Frase correcta:'}
              </p>
              <p className="font-editorial text-lg text-[#6B1D2F]">
                {ORDER_SENTENCES[ordIdx % ORDER_SENTENCES.length].es}.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#2B1A17]/10">
            <button
              type="button"
              onClick={() => setOrdStatus('revealed')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] hover:border-[#6B1D2F] cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Ver respuesta
            </button>

            <div className="flex items-center gap-2">
              {ordStatus === 'playing' || ordStatus === 'wrong' ? (
                <button
                  type="button"
                  onClick={checkOrder}
                  disabled={ordPicked.length === 0}
                  className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] disabled:opacity-40 cursor-pointer"
                >
                  Comprobar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const next = (ordIdx + 1) % ORDER_SENTENCES.length;
                    setOrdIdx(next);
                    setupOrderRound(next);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] cursor-pointer"
                >
                  Siguiente frase
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GAME 3: TRADUCCIÓN RÁPIDA (15s) */}
      {game === 'rapida' && rapQuestions.length > 0 && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                Traducción rápida
              </h2>
              <p className="text-xs text-[#5C433D]">
                Ronda {Math.min(rapRound + 1, rapQuestions.length)} / {rapQuestions.length} · 15 segundos por palabra
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm tabular-nums">
              <span className={`inline-flex items-center gap-1 font-semibold ${rapTimer <= 5 ? 'text-[#6B1D2F]' : 'text-[#2B1A17]'}`}>
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {rapTimer}s
              </span>
              <span className="font-semibold text-[#6B1D2F]">{rapScore} pts</span>
              <button
                type="button"
                onClick={initRapida}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {rapRound >= rapQuestions.length ? (
            <div className="text-center py-8 space-y-4">
              <p className="font-editorial text-3xl text-[#2B1A17]">¡Ronda terminada!</p>
              <p className="font-mono text-3xl font-semibold text-[#6B1D2F] tabular-nums">
                {rapScore} puntos
              </p>
              <button
                type="button"
                onClick={initRapida}
                className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold cursor-pointer"
              >
                Jugar de nuevo
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/40 p-6 text-center">
                <p className="text-xs text-[#9B7528] mb-2">Elige la traducción correcta al armenio:</p>
                <p className="font-editorial text-3xl font-semibold text-[#6B1D2F]">
                  {rapQuestions[rapRound].es}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rapQuestions[rapRound].options.map((opt) => {
                  const isCorrect = opt === rapQuestions[rapRound].correctHy;
                  const done = rapPicked !== null || rapRevealed;
                  let cls = 'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                  if (done) {
                    if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                    else if (rapPicked === opt) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                    else cls = 'opacity-65 bg-[#FAF5EE]/30 border-[#2B1A17]/10';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        setRapPicked(opt);
                        if (isCorrect) {
                          const bonus = 10 + rapTimer;
                          setRapScore((s) => s + bonus);
                          onRecordScore('game_rapida', rapRound + 1, rapQuestions.length, bonus);
                        }
                      }}
                      className={`font-hy py-4 px-4 rounded-xl border text-base font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#2B1A17]/10">
                <button
                  type="button"
                  onClick={() => setRapRevealed(true)}
                  disabled={rapPicked !== null || rapRevealed}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] disabled:opacity-45 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Ver respuesta
                </button>
                <button
                  type="button"
                  disabled={rapPicked === null && !rapRevealed}
                  onClick={() => {
                    setRapRound((r) => r + 1);
                    setRapTimer(15);
                    setRapPicked(null);
                    setRapRevealed(false);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Siguiente
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* GAME 4: ESCUCHA Y ADIVINA */}
      {game === 'escucha' && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                Escucha y adivina
              </h2>
              <p className="text-xs text-[#5C433D]">
                Frase {lisIdx + 1} / {LISTEN_ITEMS.length} · Escucha el diálogo real y elige la frase correcta
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#6B1D2F] font-semibold">
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {lisTimer}s
              </span>
              <span className="font-semibold text-[#2B1A17]">{lisScore} pts</span>
              <button
                type="button"
                onClick={() => {
                  setListenRounds(makeListenOptions());
                  setLisIdx(0);
                  setLisScore(0);
                  setLisTimer(25);
                  setLisPicked(null);
                  setLisRevealed(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#6B1D2F] text-[#FAF5EE] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-xs text-[#F3DCE1]/80">
                Capítulo {LISTEN_ITEMS[lisIdx % LISTEN_ITEMS.length].episodeId}
              </p>
              <p className="font-editorial text-xl">
                Pulsa el botón para escuchar la réplica en español argentino
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => speakLine(LISTEN_ITEMS[lisIdx % LISTEN_ITEMS.length].es)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C49A45] text-[#2B1A17] font-semibold text-sm hover:bg-[#D5AE5C] cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Escuchar réplica
              </button>
              <button
                type="button"
                onClick={() => {
                  const cur = LISTEN_ITEMS[lisIdx % LISTEN_ITEMS.length];
                  onJumpToVideo(cur.episodeId, cur.seconds);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-lg border border-[#F3DCE1]/40 text-[#FAF5EE] text-xs font-medium hover:bg-[#FAF5EE]/10 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Vídeo
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {lisOptions.map((opt) => {
              const cur = LISTEN_ITEMS[lisIdx % LISTEN_ITEMS.length];
              const isCorrect = opt === cur.es;
              const done = lisPicked !== null || lisRevealed;
              let cls = 'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
              if (done) {
                if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                else if (lisPicked === opt) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                else cls = 'opacity-65';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setLisPicked(opt);
                    if (isCorrect) {
                      setLisScore((s) => s + 15);
                      onRecordScore('game_escucha', lisIdx + 1, LISTEN_ITEMS.length, 15);
                    }
                  }}
                  className={`w-full text-left py-3.5 px-4 rounded-xl border text-sm sm:text-base font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {(lisPicked !== null || lisRevealed) && (
            <div className="rounded-xl bg-[#F3DCE1]/55 border border-[#C47A8A]/35 p-4">
              <p className="font-hy text-sm font-medium text-[#6B1D2F]">
                {LISTEN_ITEMS[lisIdx % LISTEN_ITEMS.length].hy}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[#2B1A17]/10">
            <button
              type="button"
              onClick={() => setLisRevealed(true)}
              disabled={lisPicked !== null || lisRevealed}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] disabled:opacity-45 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Ver respuesta
            </button>
            <button
              type="button"
              disabled={lisPicked === null && !lisRevealed}
              onClick={() => {
                if (lisIdx + 1 >= LISTEN_ITEMS.length) setListenRounds(makeListenOptions());
                setLisIdx((i) => (i + 1) % LISTEN_ITEMS.length);
                setLisTimer(25);
                setLisPicked(null);
                setLisRevealed(false);
              }}
              className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              Siguiente audio
            </button>
          </div>
        </div>
      )}

      {/* GAME 5: DETECTIVE DE PALABRAS */}
      {game === 'detective' && detList.length > 0 && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                Detective de palabras
              </h2>
              <p className="text-xs text-[#5C433D]">
                Caso {detIdx + 1} / {detList.length} · Escribe la palabra exacta que falta en el diálogo
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#6B1D2F] font-semibold">
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {detTimer}s
              </span>
              <span className="font-semibold text-[#2B1A17]">{detScore} pts</span>
              <button
                type="button"
                onClick={initDetective}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {(() => {
            const cur = detList[detIdx % detList.length];
            return (
              <>
                <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/40 p-5 space-y-2">
                  <p className="text-xs text-[#9B7528]">
                    Capítulo {cur.episodeId} · Pista en armenio:{' '}
                    <span className="font-hy font-semibold text-[#6B1D2F]">{cur.hintHy}</span>
                  </p>
                  <p className="font-editorial text-2xl font-semibold text-[#2B1A17]">
                    {detState === 'correct' || detState === 'revealed'
                      ? cur.fullSentenceEs
                      : cur.sentenceWithBlank}
                  </p>
                  <p className="font-hy text-xs text-[#5C433D]">{cur.sentenceHy}</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (detState !== 'playing' && detState !== 'wrong') return;
                    if (
                      detInput.trim().toLowerCase() ===
                      cur.correctAnswer.trim().toLowerCase()
                    ) {
                      setDetState('correct');
                      setDetScore((s) => s + 20);
                      onRecordScore('game_detective', detIdx + 1, detList.length, 20);
                    } else {
                      setDetState('wrong');
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-3"
                >
                  <input
                    type="text"
                    value={detInput}
                    onChange={(e) => setDetInput(e.target.value)}
                    disabled={detState === 'correct' || detState === 'revealed'}
                    placeholder="Escribe la palabra faltante..."
                    className="flex-1 px-4 py-3 rounded-lg bg-[#FAF5EE]/70 border border-[#2B1A17]/15 text-base text-[#2B1A17] focus:outline-none focus:border-[#6B1D2F]"
                  />
                  <button
                    type="submit"
                    disabled={detState === 'correct' || detState === 'revealed'}
                    className="px-6 py-3 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] font-semibold text-sm hover:bg-[#4E1221] disabled:opacity-40 cursor-pointer"
                  >
                    Verificar
                  </button>
                </form>

                {detState === 'wrong' && (
                  <p className="inline-flex items-center gap-1.5 text-sm text-[#6B1D2F] font-medium">
                    <XCircle className="w-4 h-4" />
                    No es esa palabra. Pista: empieza con «{cur.correctAnswer[0]}» ({cur.correctAnswer.length} letras).
                  </p>
                )}

                {(detState === 'correct' || detState === 'revealed') && (
                  <div className="rounded-xl bg-[#FAF5EE] border border-[#2D6A4F]/40 p-4 flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332]">
                      <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                      Palabra correcta: <span className="text-[#6B1D2F]">{cur.correctAnswer}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(cur.episodeId, cur.seconds)}
                      className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      Ver escena ({cur.time})
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-[#2B1A17]/10">
                  <button
                    type="button"
                    onClick={() => setDetState('revealed')}
                    disabled={detState === 'correct' || detState === 'revealed'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] disabled:opacity-45 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    Ver respuesta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDetIdx((i) => (i + 1) % detList.length);
                      setDetInput('');
                      setDetTimer(25);
                      setDetState('playing');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold cursor-pointer"
                  >
                    Siguiente caso
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* GAME 6: DESAFÍO FINAL (ALL 3 EPISODES) */}
      {game === 'desafio' && finList.length > 0 && (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#C49A45]/50 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#6B1D2F]">
                Desafío final · Capítulos 26, 27 y 28
              </h2>
              <p className="text-xs text-[#5C433D]">
                Pregunta {Math.min(finIdx + 1, finList.length)} / {finList.length}
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-sm tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#6B1D2F] font-semibold">
                <Clock className="w-4 h-4 text-[#C49A45]" />
                {finTimer}s
              </span>
              <span className="font-semibold text-[#2B1A17]">{finScore} pts</span>
              <button
                type="button"
                onClick={initDesafio}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#2B1A17]/15 font-sans text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {finIdx >= finList.length ? (
            <div className="text-center py-8 space-y-4">
              <Trophy className="w-12 h-12 text-[#C49A45] mx-auto" />
              <h3 className="font-editorial text-3xl text-[#2B1A17]">
                ¡Desafío final completado!
              </h3>
              <p className="font-mono text-4xl font-semibold text-[#6B1D2F] tabular-nums">
                {finScore} puntos
              </p>
              <button
                type="button"
                onClick={initDesafio}
                className="px-6 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold cursor-pointer"
              >
                Volver a competir
              </button>
            </div>
          ) : (
            (() => {
              const cur = finList[finIdx];
              const done = finPicked !== null || finRevealed;
              return (
                <>
                  <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/40 p-5 space-y-2">
                    <p className="text-xs text-[#9B7528] font-medium">{cur.tag}</p>
                    <p className="font-editorial text-xl sm:text-2xl font-semibold text-[#2B1A17]">
                      {cur.promptEs}
                    </p>
                    {done && (
                      <p className="font-hy text-xs text-[#6B1D2F] pt-1">{cur.promptHy}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {cur.options.map((opt) => {
                      const isCorrect = opt === cur.correct;
                      let cls = 'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                      if (done) {
                        if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                        else if (finPicked === opt) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                        else cls = 'opacity-65';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setFinPicked(opt);
                            if (isCorrect) {
                              const pts = 20 + finTimer;
                              setFinScore((s) => s + pts);
                              onRecordScore('game_desafio', finIdx + 1, finList.length, pts);
                            }
                          }}
                          className={`py-3.5 px-4 rounded-xl border text-left text-sm sm:text-base font-medium transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#2B1A17]/10">
                    <button
                      type="button"
                      onClick={() => setFinRevealed(true)}
                      disabled={done}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] disabled:opacity-45 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Ver respuesta
                    </button>
                    <button
                      type="button"
                      disabled={!done}
                      onClick={() => {
                        setFinIdx((i) => i + 1);
                        setFinTimer(20);
                        setFinPicked(null);
                        setFinRevealed(false);
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Siguiente
                    </button>
                  </div>
                </>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
};
