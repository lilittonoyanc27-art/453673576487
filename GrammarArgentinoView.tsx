import React, { useState } from 'react';
import { CheckCircle2, Play, Volume2 } from 'lucide-react';
import { EPISODES } from './episodesMeta';
import {
  ARGENTINE_EXPRESSIONS,
  GRAMMAR_BY_EPISODE,
  VOSEO_EXPLANATION,
  VOSEO_PAIRS,
} from './grammarConversationData';
import { ClickableSpanish } from './ClickableSpanish';
import type { EpisodeId } from './types';

interface GrammarArgentinoViewProps {
  mode: 'argentino' | 'gramatica';
  episodeId: EpisodeId;
  onSelectEpisode: (id: EpisodeId) => void;
  onJumpToVideo: (episodeId: EpisodeId, seconds: number) => void;
}

const VOSEO_DRILL = [
  { tu: 'Tú tienes', options: ['Vos tenés', 'Vos tienes', 'Vos tenís'], answer: 'Vos tenés', hy: 'Դու ունես' },
  { tu: 'Tú eres', options: ['Vos eres', 'Vos sos', 'Vos ses'], answer: 'Vos sos', hy: 'Դու ես' },
  { tu: 'Ven', options: ['Vení', 'Vene', 'Venís'], answer: 'Vení', hy: 'Արի՛' },
  { tu: 'Dime', options: ['Decime', 'Dime vos', 'Dicime'], answer: 'Decime', hy: 'Ասա՛ ինձ' },
  { tu: 'Tú puedes', options: ['Vos podés', 'Vos puedes', 'Vos pudés'], answer: 'Vos podés', hy: 'Դու կարող ես' },
  { tu: 'Mira', options: ['Mirá', 'Mirés', 'Mirás'], answer: 'Mirá', hy: 'Նայի՛ր' },
];

export const GrammarArgentinoView: React.FC<GrammarArgentinoViewProps> = ({
  mode,
  episodeId,
  onSelectEpisode,
  onJumpToVideo,
}) => {
  const [drillAnswers, setDrillAnswers] = useState<Record<number, string>>({});

  const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-AR';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  if (mode === 'argentino') {
    return (
      <div className="space-y-8 pb-16">
        {/* Header */}
        <div className="border-b border-[#2B1A17]/12 pb-5 space-y-2">
          <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
            Español rioplatense · Explicaciones en español y armenio
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            {VOSEO_EXPLANATION.titleEs}
          </h1>
          <p className="font-hy text-base text-[#6B1D2F] font-medium">
            {VOSEO_EXPLANATION.titleHy}
          </p>
        </div>

        {/* Bilingual Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="rounded-xl bg-white border border-[#2B1A17]/12 p-6 space-y-3">
            <h2 className="font-editorial text-xl font-semibold text-[#6B1D2F]">
              01. ¿Por qué se usa «vos»?
            </h2>
            <p className="text-sm text-[#2B1A17] leading-relaxed">
              {VOSEO_EXPLANATION.introEs}
            </p>
            <p className="font-hy text-xs text-[#5C433D] leading-relaxed pt-2 border-t border-[#2B1A17]/10">
              {VOSEO_EXPLANATION.introHy}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#2B1A17]/12 p-6 space-y-3">
            <h2 className="font-editorial text-xl font-semibold text-[#6B1D2F]">
              02. Presente de indicativo
            </h2>
            <p className="text-sm text-[#2B1A17] leading-relaxed">
              {VOSEO_EXPLANATION.presentRuleEs}
            </p>
            <p className="font-hy text-xs text-[#5C433D] leading-relaxed pt-2 border-t border-[#2B1A17]/10">
              {VOSEO_EXPLANATION.presentRuleHy}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#2B1A17]/12 p-6 space-y-3">
            <h2 className="font-editorial text-xl font-semibold text-[#6B1D2F]">
              03. Imperativo afirmativo
            </h2>
            <p className="text-sm text-[#2B1A17] leading-relaxed">
              {VOSEO_EXPLANATION.imperativeRuleEs}
            </p>
            <p className="font-hy text-xs text-[#5C433D] leading-relaxed pt-2 border-t border-[#2B1A17]/10">
              {VOSEO_EXPLANATION.imperativeRuleHy}
            </p>
          </div>
        </div>

        {/* 10 Core Tú vs Vos Pairs from the Series */}
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
            Comparación directa: Tú vs. Vos
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VOSEO_PAIRS.map((pair) => {
              const [m, s] = pair.time.split(':').map(Number);
              const sec = (m || 0) * 60 + (s || 0);
              return (
                <div
                  key={pair.vos}
                  className="rounded-xl bg-white border border-[#2B1A17]/12 p-5 space-y-3 hover:border-[#C49A45] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm text-[#5C433D] line-through decoration-[#C47A8A]">
                        {pair.tu}
                      </span>
                      <span aria-hidden="true" className="text-[#C49A45]">→</span>
                      <span className="font-editorial text-xl font-semibold text-[#6B1D2F]">
                        {pair.vos}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speak(pair.vos)}
                      className="p-1.5 rounded-md text-[#5C433D] hover:text-[#6B1D2F] cursor-pointer"
                      title="Escuchar"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#9B7528]">
                    <span className="font-hy font-medium text-[#2B1A17]">{pair.hy}</span>
                    <span>
                      {pair.type} · Cap. {pair.episodeId} ({pair.time})
                    </span>
                  </div>

                  <div className="rounded-lg bg-[#FAF5EE] p-3 flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <ClickableSpanish
                        es={`«${pair.dialogueEs}»`}
                        hy={pair.dialogueHy}
                        className="text-sm italic text-[#2B1A17]"
                        showHint
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToVideo(pair.episodeId, sec)}
                      className="text-xs font-semibold text-[#6B1D2F] hover:underline shrink-0 inline-flex items-center gap-1 cursor-pointer pt-0.5"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Ver
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Argentine Slang & Expressions from Muñeca Brava */}
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#2B1A17]">
            Expresiones porteñas de la serie
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ARGENTINE_EXPRESSIONS.map((item) => (
              <div
                key={item.es}
                className="rounded-xl bg-white border border-[#2B1A17]/12 p-5 space-y-2.5"
              >
                <h3 className="font-editorial text-lg font-semibold text-[#6B1D2F]">
                  {item.es}
                </h3>
                <p className="font-hy text-sm font-medium text-[#2B1A17]">{item.hy}</p>
                <p className="text-xs text-[#5C433D] leading-relaxed">{item.noteEs}</p>
                <p className="font-hy text-xs text-[#5C433D] leading-relaxed">{item.noteHy}</p>
                <div className="pt-2 border-t border-[#2B1A17]/10">
                  <ClickableSpanish
                    es={`«${item.exampleEs}»`}
                    hy={item.exampleHy}
                    className="text-xs italic text-[#2B1A17]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Mini Interactive Voseo Practice */}
        <section className="rounded-2xl bg-white border border-[#C49A45]/45 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-[#2B1A17]">
                Práctica rápida de voseo
              </h2>
              <p className="text-xs text-[#5C433D]">
                Transformá cada forma de «tú» al español argentino de Mili e Ivo
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrillAnswers({})}
              className="text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer"
            >
              Reiniciar práctica
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {VOSEO_DRILL.map((item, idx) => {
              const picked = drillAnswers[idx];
              return (
                <div
                  key={item.tu}
                  className="rounded-xl bg-[#FAF5EE] p-4 space-y-3 border border-[#2B1A17]/10"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#2B1A17]">{item.tu}</span>
                    <span className="font-hy text-xs text-[#6B1D2F]">{item.hy}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.options.map((opt) => {
                      const isCorrect = opt === item.answer;
                      const isSelected = picked === opt;
                      let cls = 'bg-white border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]';
                      if (picked) {
                        if (isCorrect) cls = 'bg-[#2D6A4F] border-[#2D6A4F] text-white';
                        else if (isSelected) cls = 'bg-[#6B1D2F] border-[#6B1D2F] text-white';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setDrillAnswers((prev) => ({ ...prev, [idx]: opt }))
                          }
                          className={`px-3 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked === item.answer && (
                    <p className="inline-flex items-center gap-1 text-xs text-[#2D6A4F] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ¡Perfecto!
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // GRAMÁTICA DEL EPISODIO
  const grammarList = GRAMMAR_BY_EPISODE[episodeId];

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2B1A17]/12 pb-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
            10 estructuras esenciales · Ejemplos reales del guion
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            Gramática del episodio
          </h1>
          <p className="text-sm text-[#5C433D]">
            Explicaciones claras y breves en armenio sobre las frases reales del Capítulo {episodeId}.
          </p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {grammarList.map((g, idx) => (
          <article
            key={g.id}
            className="rounded-xl bg-white border border-[#2B1A17]/12 p-6 space-y-4 hover:border-[#C49A45] transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#9B7528] font-mono tabular-nums">
                  {String(idx + 1).padStart(2, '0')} · {g.time}
                </p>
                <h2 className="font-editorial text-xl font-semibold text-[#2B1A17] mt-0.5">
                  {g.topic}
                </h2>
                <p className="font-hy text-xs text-[#6B1D2F] font-medium mt-0.5">
                  {g.topicHy}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onJumpToVideo(g.episodeId, g.seconds)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B1D2F] hover:underline cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Escena
              </button>
            </div>

            <div className="rounded-lg bg-[#FAF5EE] border border-[#C49A45]/35 p-4 space-y-2">
              <ClickableSpanish
                es={`«${g.exampleEs}»`}
                hy={g.exampleHy}
                className="font-editorial italic text-lg text-[#2B1A17]"
                showHint
              />
              <p className="text-xs text-[#9B7528]">
                Clave gramatical: <strong className="text-[#6B1D2F]">{g.highlight}</strong>
              </p>
            </div>

            <div className="space-y-1.5 text-sm">
              <p className="text-[#4A332D] leading-relaxed">{g.explanationEs}</p>
              <p className="font-hy text-xs text-[#6B1D2F] leading-relaxed">
                {g.explanationHy}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
