import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Languages,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { EPISODES } from './episodesMeta';
import { COMPREHENSION_BY_EPISODE } from './comprehensionData';
import {
  FILL_BLANK_BY_EPISODE,
  TRUE_FALSE_BY_EPISODE,
  WHO_SAID_IT_BY_EPISODE,
} from './exercisesData';
import { ClickableSpanish } from './ClickableSpanish';
import type { EpisodeId, ExerciseTab, UserProgress } from './types';

interface ExercisesViewProps {
  episodeId: EpisodeId;
  onSelectEpisode: (id: EpisodeId) => void;
  progress: UserProgress;
  onRecordScore: (
    taskKey: string,
    correct: number,
    total: number,
    points: number
  ) => void;
  onJumpToVideo: (episodeId: EpisodeId, seconds: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function optionOrders<T>(questions: readonly T[], options: (q: T) => readonly unknown[], correctIndex: (q: T) => number): number[][] {
  let previous = -1;
  return questions.map((q) => {
    const correct = correctIndex(q);
    const order = shuffle(options(q).map((_, i) => i));
    if (order.indexOf(correct) === previous && order.length > 1) {
      const choices = order.map((_, i) => i).filter((i) => i !== previous);
      const next = choices[Math.floor(Math.random() * choices.length)];
      [order[previous], order[next]] = [order[next], order[previous]];
    }
    previous = order.indexOf(correct);
    return order;
  });
}

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  episodeId,
  onSelectEpisode,
  progress,
  onRecordScore,
  onJumpToVideo,
}) => {
  const [tab, setTab] = useState<ExerciseTab>('comprension');

  // Shared per-quiz session state
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | number | boolean | null>(null);
  const [revealedAnswer, setRevealedAnswer] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [openOptionHy, setOpenOptionHy] = useState<Record<number, boolean>>({});

  const [session, setSession] = useState(0);
  const compList = useMemo(() => {
    const questions = COMPREHENSION_BY_EPISODE[episodeId];
    const orders = optionOrders(questions, (q) => q.options, (q) => q.correctIndex);
    return questions.map((q, i) => ({
      ...q,
      options: orders[i].map((j) => q.options[j]),
      correctIndex: orders[i].indexOf(q.correctIndex),
    }));
  }, [episodeId, session]);
  const tfList = TRUE_FALSE_BY_EPISODE[episodeId];
  const whoList = useMemo(() => {
    const questions = WHO_SAID_IT_BY_EPISODE[episodeId];
    const orders = optionOrders(questions, (q) => q.options, (q) => q.options.indexOf(q.speaker));
    return questions.map((q, i) => ({ ...q, options: orders[i].map((j) => q.options[j]) }));
  }, [episodeId, session]);
  const fillList = useMemo(() => {
    const questions = FILL_BLANK_BY_EPISODE[episodeId];
    const orders = optionOrders(questions, (q) => q.options, (q) => q.options.indexOf(q.correctAnswer));
    return questions.map((q, i) => ({ ...q, options: orders[i].map((j) => q.options[j]) }));
  }, [episodeId, session]);

  const totalCount =
    tab === 'comprension'
      ? compList.length
      : tab === 'verdadero'
      ? tfList.length
      : tab === 'quien'
      ? whoList.length
      : fillList.length;

  const defaultTime = tab === 'comprension' ? 35 : tab === 'quien' ? 25 : 30;

  const resetSession = (nextTab?: ExerciseTab) => {
    const t = nextTab ?? tab;
    setSession((s) => s + 1);
    setIndex(0);
    setScore(0);
    setAnswered(false);
    setSelectedChoice(null);
    setRevealedAnswer(false);
    setFinished(false);
    setOpenOptionHy({});
    setTimeLeft(t === 'comprension' ? 35 : t === 'quien' ? 25 : 30);
  };

  useEffect(() => {
    resetSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episodeId, tab]);

  // Countdown timer for Comprehension and Who Said It (also runs gently for others)
  useEffect(() => {
    if (finished || answered) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setAnswered(true);
          setRevealedAnswer(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, answered, index, tab]);

  const handleNext = () => {
    if (index + 1 >= totalCount) {
      setFinished(true);
      const taskKey = `${tab === 'comprension' ? 'comp' : tab === 'verdadero' ? 'tf' : tab === 'quien' ? 'who' : 'fill'}_${episodeId}`;
      onRecordScore(taskKey, score, totalCount, score * 10);
      return;
    }
    setIndex((i) => i + 1);
    setAnswered(false);
    setSelectedChoice(null);
    setRevealedAnswer(false);
    setOpenOptionHy({});
    setTimeLeft(defaultTime);
  };

  const handleVerRespuesta = () => {
    setRevealedAnswer(true);
    setAnswered(true);
  };

  const currentComp = compList[index];
  const currentTF = tfList[index];
  const currentWho = whoList[index];
  const currentFill = fillList[index];

  const taskKey = `${tab === 'comprension' ? 'comp' : tab === 'verdadero' ? 'tf' : tab === 'quien' ? 'who' : 'fill'}_${episodeId}`;
  const bestRecord = progress.quizResults[taskKey];

  return (
    <div className="space-y-6 pb-16">
      {/* Header + Episode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2B1A17]/12 pb-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
            Ejercicios basados en los diálogos reales · Traducción al armenio con un clic
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            Práctica y comprensión del capítulo
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {EPISODES.map((ep) => (
            <button
              key={ep.id}
              type="button"
              onClick={() => onSelectEpisode(ep.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                ep.id === episodeId
                  ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                  : 'bg-white border border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]'
              }`}
            >
              {ep.title}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white border border-[#2B1A17]/12 rounded-xl p-1.5">
        {[
          { id: 'comprension' as ExerciseTab, label: 'Comprensión del vídeo (20)' },
          { id: 'verdadero' as ExerciseTab, label: '¿Verdadero o falso? (15)' },
          { id: 'quien' as ExerciseTab, label: '¿Quién lo dijo? (15)' },
          { id: 'completa' as ExerciseTab, label: 'Completa la frase (15)' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                : 'text-[#5C433D] hover:text-[#2B1A17] hover:bg-[#FAF5EE]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Quiz Stage */}
      {finished ? (
        <div className="rounded-2xl bg-white border border-[#C49A45]/50 p-8 sm:p-10 text-center space-y-5 max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.16em] text-[#9B7528] font-semibold">
            Capítulo {episodeId} · Resultado guardado
          </p>
          <h2 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            ¡Actividad completada!
          </h2>
          <p className="font-mono text-4xl font-semibold text-[#6B1D2F] tabular-nums">
            {score} / {totalCount}
          </p>
          <p className="text-sm text-[#5C433D]">
            Sumaste <strong className="text-[#2B1A17]">+{score * 10} puntos</strong> a tu progreso general.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => resetSession()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Repetir ejercicio
            </button>
            <button
              type="button"
              onClick={() => {
                const order: ExerciseTab[] = ['comprension', 'verdadero', 'quien', 'completa'];
                const next = order[(order.indexOf(tab) + 1) % order.length];
                setTab(next);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#2B1A17]/15 text-[#2B1A17] text-sm font-semibold hover:border-[#6B1D2F] cursor-pointer"
            >
              Siguiente modalidad
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#2B1A17]/12 p-6 sm:p-8 space-y-6 shadow-sm">
          {/* Top Progress & Timer Metadata (clean unboxed text) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B1A17]/10 pb-4 text-xs">
            <div className="flex items-center gap-2 text-[#5C433D] font-mono tabular-nums">
              <span className="font-semibold text-[#6B1D2F]">
                Pregunta {index + 1} / {totalCount}
              </span>
              <span aria-hidden="true">·</span>
              <span>Puntos: {score}</span>
              {bestRecord && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Mejor marca: {bestRecord.bestScore}/{bestRecord.total}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 font-mono tabular-nums text-sm font-semibold text-[#6B1D2F]">
              <Clock className="w-4 h-4 text-[#C49A45]" />
              <span>{timeLeft}s</span>
            </div>
          </div>

          {/* 1. COMPRENSIÓN DEL VÍDEO */}
          {tab === 'comprension' && currentComp && (
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#9B7528]">
                  Toca la pregunta o el icono de traducción de cada opción para abrir el armenio
                </p>
                <ClickableSpanish
                  es={currentComp.questionEs}
                  hy={currentComp.questionHy}
                  className="font-editorial text-xl sm:text-2xl font-semibold text-[#2B1A17]"
                  showHint
                />
              </div>

              <div className="space-y-2.5">
                {currentComp.options.map((opt, idx) => {
                  const isCorrect = idx === currentComp.correctIndex;
                  const isPicked = selectedChoice === idx;
                  let stateStyle =
                    'bg-[#FAF5EE]/60 border-[#2B1A17]/12 hover:border-[#6B1D2F]';
                  if (answered) {
                    if (isCorrect) {
                      stateStyle = 'bg-[#2D6A4F]/10 border-[#2D6A4F] text-[#1B4332]';
                    } else if (isPicked) {
                      stateStyle = 'bg-[#6B1D2F]/10 border-[#6B1D2F] text-[#6B1D2F]';
                    } else {
                      stateStyle = 'bg-[#FAF5EE]/30 border-[#2B1A17]/8 opacity-75';
                    }
                  }

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border transition-colors ${stateStyle}`}
                    >
                      <div className="flex items-start justify-between gap-2 p-3.5">
                        <button
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setSelectedChoice(idx);
                            setAnswered(true);
                            if (isCorrect) setScore((s) => s + 1);
                          }}
                          className="flex-1 text-left flex items-start gap-3 cursor-pointer disabled:cursor-default"
                        >
                          <span className="font-mono text-xs font-semibold text-[#9B7528] pt-0.5">
                            {OPTION_LETTERS[idx]}.
                          </span>
                          <span className="text-sm sm:text-base font-medium text-[#2B1A17]">
                            {opt.es}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setOpenOptionHy((prev) => ({
                              ...prev,
                              [idx]: !prev[idx],
                            }))
                          }
                          className="p-1.5 rounded-md text-[#9B7528] hover:text-[#6B1D2F] hover:bg-white cursor-pointer shrink-0"
                          title="Traducir opción al armenio"
                        >
                          <Languages className="w-4 h-4" />
                        </button>
                      </div>
                      {openOptionHy[idx] && (
                        <p className="font-hy text-xs sm:text-sm text-[#6B1D2F] px-10 pb-3">
                          {opt.hy}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {answered && (
                <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B1A17]">
                      {selectedChoice === currentComp.correctIndex ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                          ¡Respuesta correcta!
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-[#6B1D2F]" />
                          {revealedAnswer
                            ? `Respuesta correcta: ${OPTION_LETTERS[currentComp.correctIndex]}`
                            : `Incorrecto · Correcta: ${OPTION_LETTERS[currentComp.correctIndex]}`}
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(episodeId, currentComp.seconds)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Ver momento en el vídeo ({currentComp.time})
                    </button>
                  </div>
                  <p className="text-sm text-[#4A332D]">{currentComp.explanationEs}</p>
                  <p className="font-hy text-xs text-[#6B1D2F]">{currentComp.explanationHy}</p>
                </div>
              )}
            </div>
          )}

          {/* 2. ¿VERDADERO O FALSO? */}
          {tab === 'verdadero' && currentTF && (
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="text-xs text-[#9B7528]">
                  ¿Corresponde esta afirmación a lo que ocurre en el Capítulo {episodeId}?
                </p>
                <ClickableSpanish
                  es={currentTF.statementEs}
                  hy={currentTF.statementHy}
                  className="font-editorial text-xl sm:text-2xl font-semibold text-[#2B1A17]"
                  showHint
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Verdadero', value: true },
                  { label: 'Falso', value: false },
                ].map((btn) => {
                  const isCorrect = currentTF.isTrue === btn.value;
                  const isPicked = selectedChoice === btn.value;
                  let cls =
                    'bg-[#FAF5EE] border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                  if (answered) {
                    if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                    else if (isPicked) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                    else cls = 'bg-[#FAF5EE]/40 border-[#2B1A17]/10 opacity-70';
                  }

                  return (
                    <button
                      key={btn.label}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoice(btn.value);
                        setAnswered(true);
                        if (isCorrect) setScore((s) => s + 1);
                      }}
                      className={`py-4 px-5 rounded-xl border font-semibold text-base transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B1A17]">
                      {selectedChoice === currentTF.isTrue ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                          ¡Correcto!
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-[#6B1D2F]" />
                          Respuesta correcta: {currentTF.isTrue ? 'Verdadero' : 'Falso'}
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(episodeId, currentTF.seconds)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Ver en {currentTF.time}
                    </button>
                  </div>
                  <p className="text-sm text-[#4A332D]">{currentTF.explanationEs}</p>
                  <p className="font-hy text-xs text-[#6B1D2F]">{currentTF.explanationHy}</p>
                </div>
              )}
            </div>
          )}

          {/* 3. ¿QUIÉN LO DIJO? */}
          {tab === 'quien' && currentWho && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/40 p-5 space-y-2">
                <p className="text-xs text-[#9B7528] font-mono tabular-nums">
                  Cita real · Capítulo {episodeId} · {currentWho.time}
                </p>
                <ClickableSpanish
                  es={`«${currentWho.quoteEs}»`}
                  hy={currentWho.quoteHy}
                  className="font-editorial italic text-xl sm:text-2xl font-semibold text-[#6B1D2F]"
                  showHint
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentWho.options.map((character) => {
                  const isCorrect = character === currentWho.speaker;
                  const isPicked = selectedChoice === character;
                  let cls =
                    'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                  if (answered) {
                    if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                    else if (isPicked) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                    else cls = 'bg-[#FAF5EE]/40 border-[#2B1A17]/10 opacity-70';
                  }

                  return (
                    <button
                      key={character}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoice(character);
                        setAnswered(true);
                        if (isCorrect) setScore((s) => s + 1);
                      }}
                      className={`py-3.5 px-4 rounded-xl border font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {character}
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B1A17]">
                      {selectedChoice === currentWho.speaker ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" />
                          ¡Exacto! Lo dijo {currentWho.speaker}
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-[#6B1D2F]" />
                          Lo dijo: {currentWho.speaker}
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(episodeId, currentWho.seconds)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Ver en {currentWho.time}
                    </button>
                  </div>
                  <p className="text-sm text-[#4A332D]">{currentWho.contextEs}</p>
                  <p className="font-hy text-xs text-[#6B1D2F]">{currentWho.contextHy}</p>
                </div>
              )}
            </div>
          )}

          {/* 4. COMPLETA LA FRASE */}
          {tab === 'completa' && currentFill && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/40 p-5 space-y-2">
                <p className="text-xs text-[#9B7528]">
                  Elige la palabra correcta · Toca la frase para ver la traducción al armenio
                </p>
                <ClickableSpanish
                  es={answered ? currentFill.fullSentenceEs : currentFill.sentenceWithBlank}
                  hy={currentFill.sentenceHy}
                  className="font-editorial text-xl sm:text-2xl font-semibold text-[#2B1A17]"
                  showHint
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentFill.options.map((word, idx) => {
                  const isCorrect = word === currentFill.correctAnswer;
                  const isPicked = selectedChoice === word;
                  let cls =
                    'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                  if (answered) {
                    if (isCorrect) cls = 'bg-[#2D6A4F]/15 border-[#2D6A4F] text-[#1B4332]';
                    else if (isPicked) cls = 'bg-[#6B1D2F]/15 border-[#6B1D2F] text-[#6B1D2F]';
                    else cls = 'bg-[#FAF5EE]/40 border-[#2B1A17]/10 opacity-70';
                  }

                  return (
                    <button
                      key={word}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSelectedChoice(word);
                        setAnswered(true);
                        if (isCorrect) setScore((s) => s + 1);
                      }}
                      className={`py-3.5 px-4 rounded-xl border text-left flex items-center gap-3 font-semibold text-base transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="font-mono text-xs text-[#9B7528]">
                        {OPTION_LETTERS[idx]}.
                      </span>
                      <span>{word}</span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#2B1A17]">
                      Respuesta correcta: <span className="text-[#6B1D2F]">{currentFill.correctAnswer}</span>{' '}
                      <span className="font-hy font-normal text-[#5C433D]">
                        ({currentFill.hintHy})
                      </span>
                    </p>
                    <p className="font-hy text-xs text-[#6B1D2F]">{currentFill.sentenceHy}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToVideo(episodeId, currentFill.seconds)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Ver en {currentFill.time}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Action Footer: Ver respuesta + Siguiente */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#2B1A17]/10">
            <button
              type="button"
              onClick={handleVerRespuesta}
              disabled={answered}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2B1A17]/15 text-sm font-medium text-[#5C433D] hover:border-[#6B1D2F] hover:text-[#6B1D2F] disabled:opacity-45 cursor-pointer disabled:cursor-default"
            >
              <Eye className="w-4 h-4" />
              Ver respuesta
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!answered}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              {index + 1 >= totalCount ? 'Ver resultado final' : 'Siguiente'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
