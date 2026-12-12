import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Gamepad2,
  MessageCircle,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { EPISODES } from './episodesMeta';
import { ClickableSpanish } from './ClickableSpanish';
import {
  formatSeconds,
  type AppSection,
  type EpisodeId,
  type UserProgress,
} from './types';

interface HomeViewProps {
  progress: UserProgress;
  activeEpisode: EpisodeId;
  onSelectEpisode: (id: EpisodeId, targetSection?: AppSection) => void;
  onNavigate: (section: AppSection) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  activeEpisode,
  onSelectEpisode,
  onNavigate,
}) => {
  const lastEpisodeMeta =
    EPISODES.find((e) => e.id === progress.lastEpisodeId) ?? EPISODES[0];
  const lastPos = progress.positions[progress.lastEpisodeId] ?? 0;

  const getEpisodeCompletion = (epId: EpisodeId): number => {
    const keys = [
      `comp_${epId}`,
      `tf_${epId}`,
      `who_${epId}`,
      `fill_${epId}`,
    ];
    const doneCount = keys.filter((k) => progress.completedTasks.includes(k)).length;
    const posSec = progress.positions[epId] ?? 0;
    const watchPart = Math.min(40, Math.round((posSec / 2200) * 40));
    const taskPart = Math.round((doneCount / keys.length) * 60);
    return Math.min(100, watchPart + taskPart);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Romantic Editorial Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-[#6B1D2F] text-[#FAF5EE] border border-[#C49A45]/35 shadow-sm">
        {/* Subtle late-90s Buenos Aires ornamental architectural linework */}
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-15"
          viewBox="0 0 600 420"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="470" cy="110" r="170" stroke="#C49A45" strokeWidth="1.2" />
          <circle cx="470" cy="110" r="130" stroke="#F3DCE1" strokeWidth="0.9" strokeDasharray="4 6" />
          <path d="M180 420 C260 280, 390 250, 600 220" stroke="#C49A45" strokeWidth="1" />
          <path d="M120 420 C230 310, 380 300, 600 285" stroke="#F3DCE1" strokeWidth="0.8" />
          <rect x="405" y="45" width="130" height="130" rx="65" stroke="#C49A45" strokeWidth="0.8" />
        </svg>

        <div className="relative z-10 px-6 py-10 md:px-12 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs tracking-[0.18em] text-[#F3DCE1]/90 font-medium">
              Buenos Aires, 1998 · Español argentino con traducción al armenio
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] text-[#FAF5EE]">
              MUÑECA BRAVA — Aprende español con Mili e Ivo
            </h1>
            <div className="max-w-2xl text-[#FAF5EE]/90 text-base leading-relaxed">
              <ClickableSpanish
                es="Sumergite en los capítulos 26, 27 y 28 de la novela más querida de Argentina. Hacé clic en cualquier frase en español para descubrir su traducción exacta al armenio sin detener el vídeo."
                hy="Ընկղմվիր Արգենտինայի ամենասիրված սերիալի 26, 27 և 28-րդ սերիաների մեջ։ Սեղմիր ցանկացած իսպաներեն նախադասության վրա՝ առանց տեսանյութը կանգնեցնելու հայերեն ճշգրիտ թարգմանությունը բացելու համար։"
                className="text-[#FAF5EE]/90 hover:text-[#F3DCE1]"
                hyClassName="bg-[#FAF5EE] text-[#6B1D2F] border-[#C49A45]"
                showHint
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onSelectEpisode(progress.lastEpisodeId, 'video')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#C49A45] text-[#2B1A17] font-semibold text-sm hover:bg-[#D5AE5C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                {`Ver ${lastEpisodeMeta.title}`}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('argentino')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#F3DCE1]/40 text-[#FAF5EE] font-medium text-sm hover:bg-[#FAF5EE]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Explorar el voseo argentino
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Student Progress Summary Card */}
          <div className="lg:col-span-4 bg-[#4E1221]/85 border border-[#C49A45]/35 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#FAF5EE]/15 pb-3">
              <span className="font-editorial text-lg text-[#FAF5EE]">Tu progreso</span>
              <span className="font-mono text-sm text-[#C49A45] tabular-nums">
                {progress.totalPoints} pts
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-[#F3DCE1]/75">Último episodio</p>
                <p className="font-semibold text-[#FAF5EE] mt-0.5">{lastEpisodeMeta.title}</p>
                <p className="font-mono text-xs text-[#C49A45] tabular-nums mt-0.5">
                  {formatSeconds(lastPos)} / {lastEpisodeMeta.durationLabel}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#F3DCE1]/75">Mi diccionario</p>
                <p className="font-semibold text-[#FAF5EE] mt-0.5 tabular-nums">
                  {progress.savedWords.length} guardadas
                </p>
                <p className="text-xs text-[#F3DCE1]/75 tabular-nums mt-0.5">
                  {progress.learnedWordIds.length} dominadas
                </p>
              </div>
            </div>

            <div className="pt-1 border-t border-[#FAF5EE]/15 flex items-center justify-between text-xs text-[#F3DCE1]/85">
              <span>Actividades completadas</span>
              <span className="font-mono tabular-nums text-[#C49A45]">
                {progress.completedTasks.length} / 18
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Three Large Episode Cards */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#2B1A17]/10 pb-4">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
              Tres capítulos completos · 1.655 líneas sincronizadas
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#2B1A17] mt-1">
              Elige un capítulo para estudiar
            </h2>
          </div>
          <p className="text-sm text-[#5C433D]">
            Haz clic en cualquier texto en español para abrir la traducción al armenio
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {EPISODES.map((ep) => {
            const pct = getEpisodeCompletion(ep.id);
            const savedTime = progress.positions[ep.id] ?? 0;
            const isCurrent = activeEpisode === ep.id;

            return (
              <article
                key={ep.id}
                className={`flex flex-col justify-between rounded-xl bg-white border transition-all duration-200 overflow-hidden ${
                  isCurrent
                    ? 'border-[#6B1D2F] shadow-md'
                    : 'border-[#2B1A17]/12 hover:border-[#C49A45]'
                }`}
              >
                {/* Romantic late-90s episode header artwork */}
                <div className={`relative p-6 bg-gradient-to-br ${ep.accentTone} text-[#FAF5EE]`}>
                  <svg
                    className="pointer-events-none absolute right-2 top-2 w-24 h-24 opacity-20"
                    viewBox="0 0 120 120"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="60" cy="60" r="48" stroke="#C49A45" strokeWidth="1.2" />
                    <circle cx="60" cy="60" r="34" stroke="#F3DCE1" strokeWidth="0.9" strokeDasharray="3 4" />
                    <text
                      x="60"
                      y="68"
                      textAnchor="middle"
                      fill="#C49A45"
                      fontFamily="Playfair Display, Georgia, serif"
                      fontSize="28"
                      fontWeight="600"
                    >
                      {ep.id}
                    </text>
                  </svg>

                  <div className="relative z-10 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#F3DCE1]/85 font-mono tabular-nums">
                      <span>{ep.durationLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ep.totalLines} líneas</span>
                      {savedTime > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#C49A45]">en {formatSeconds(savedTime)}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#FAF5EE]">
                      {ep.title}
                    </h3>
                    <p className="text-sm text-[#F3DCE1] font-medium">{ep.subtitle}</p>
                  </div>
                </div>

                {/* Card body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="text-sm text-[#4A332D] leading-relaxed">
                      <ClickableSpanish
                        es={ep.synopsisEs}
                        hy={ep.synopsisHy}
                        showHint
                      />
                    </div>

                    {/* Featured dialogue quote */}
                    <div className="pt-3 border-t border-[#2B1A17]/10">
                      <div className="flex items-center justify-between text-xs text-[#9B7528] mb-1">
                        <span>Frase destacada</span>
                        <span className="font-mono tabular-nums">{ep.featuredTime}</span>
                      </div>
                      <ClickableSpanish
                        es={`«${ep.featuredQuoteEs}»`}
                        hy={ep.featuredQuoteHy}
                        className="font-editorial italic text-base text-[#6B1D2F]"
                      />
                    </div>
                  </div>

                  {/* Progress + CTA */}
                  <div className="space-y-4 pt-3 border-t border-[#2B1A17]/10">
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#5C433D] mb-1.5">
                        <span>Avance del capítulo</span>
                        <span className="font-mono tabular-nums font-semibold text-[#6B1D2F]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F3E9DC] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6B1D2F] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectEpisode(ep.id, 'video')}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-sm font-semibold hover:bg-[#4E1221] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Ver capítulo
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectEpisode(ep.id, 'vocabulario')}
                        className="px-3.5 py-2.5 rounded-lg border border-[#2B1A17]/15 text-[#2B1A17] text-sm font-medium hover:border-[#6B1D2F] hover:text-[#6B1D2F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Vocabulario
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Study Modules Overview Grid */}
      <section className="space-y-5">
        <div className="border-b border-[#2B1A17]/10 pb-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
            Tu ruta de aprendizaje
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              section: 'video' as AppSection,
              icon: Clock,
              title: 'Subtítulos interactivos',
              meta: '1.655 frases · Traducción al clic',
              es: 'Traducción instantánea al armenio al tocar cualquier frase sin detener el vídeo, velocidad variable y repetición inmediata.',
              hy: 'Ակնթարթային հայերեն թարգմանություն ցանկացած նախադասության վրա սեղմելիս՝ առանց տեսանյութը դադարեցնելու, արագության կարգավորում և կրկնություն։',
            },
            {
              section: 'vocabulario' as AppSection,
              icon: BookOpen,
              title: 'Vocabulario del diálogo',
              meta: '120 palabras · 40 por capítulo',
              es: 'Expresiones reales de la serie con ejemplos sincronizados y guardado en tu diccionario personal.',
              hy: 'Իրական արտահայտություններ սերիալից՝ օրինակներով և անձնական բառարանում պահպանելու հնարավորությամբ։',
            },
            {
              section: 'ejercicios' as AppSection,
              icon: CheckCircle2,
              title: 'Práctica y comprensión',
              meta: '195 actividades interactivas',
              es: 'Comprensión del vídeo, ¿Verdadero o falso?, ¿Quién lo dijo? y Completa la frase con temporizador.',
              hy: 'Տեսանյութի ըմբռնում, Ճիշտ թե սխալ, Ով է ասել և Լրացրու նախադասությունը՝ ժամաչափով։',
            },
            {
              section: 'argentino' as AppSection,
              icon: Sparkles,
              title: 'Español argentino',
              meta: 'Voseo · Tú vs. Vos',
              es: 'Domina el voseo rioplatense (tenés, sos, vení, decime) y expresiones auténticas de Buenos Aires.',
              hy: 'Տիրապետիր արգենտինական voseo-ին (tenés, sos, vení, decime) և Բուենոս Այրեսի խոսակցական արտահայտություններին։',
            },
            {
              section: 'gramatica' as AppSection,
              icon: Trophy,
              title: 'Gramática del episodio',
              meta: '10 tiempos y estructuras por capítulo',
              es: 'Aprende presente, indefinido, imperfecto, subjuntivo, imperativo y perífrasis con frases reales.',
              hy: 'Սովորիր իսպաներենի բոլոր հիմնական քերականական կառուցվածքները՝ իրական երկխոսությունների օրինակներով։',
            },
            {
              section: 'conversacion' as AppSection,
              icon: MessageCircle,
              title: 'Conversación y Juegos',
              meta: '45 preguntas · 6 minijuegos',
              es: 'Debate sobre las decisiones de Mili e Ivo y pon a prueba tu agilidad en seis juegos con puntuación.',
              hy: 'Քննարկիր Միլիի ու Իվոյի որոշումները և ստուգիր գիտելիքներդ վեց ինտերակտիվ խաղերում։',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl bg-white border border-[#2B1A17]/10 p-6 flex flex-col justify-between space-y-4 hover:border-[#C49A45] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#9B7528] font-medium">{item.meta}</span>
                    <Icon className="w-4 h-4 text-[#6B1D2F]" />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#2B1A17]">
                    {item.title}
                  </h3>
                  <div className="text-sm text-[#5C433D] leading-relaxed">
                    <ClickableSpanish es={item.es} hy={item.hy} />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(item.section)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B1D2F] hover:text-[#4E1221] cursor-pointer"
                  >
                    Abrir sección
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {item.section === 'conversacion' && (
                    <button
                      type="button"
                      onClick={() => onNavigate('juegos')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9B7528] hover:text-[#6B1D2F] cursor-pointer ml-auto"
                    >
                      <Gamepad2 className="w-4 h-4" />
                      Ir a juegos
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
