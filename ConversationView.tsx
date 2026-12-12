import React, { useState } from 'react';
import { BookOpenCheck, Check, MessageSquare, Volume2 } from 'lucide-react';
import { EPISODES } from './episodesMeta';
import { CONVERSATION_BY_EPISODE } from './grammarConversationData';
import { ClickableSpanish } from './ClickableSpanish';
import type { EpisodeId, UserProgress } from './types';

interface ConversationViewProps {
  episodeId: EpisodeId;
  onSelectEpisode: (id: EpisodeId) => void;
  progress: UserProgress;
  onSaveNote: (promptId: string, text: string) => void;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  episodeId,
  onSelectEpisode,
  progress,
  onSaveNote,
}) => {
  const [openSamples, setOpenSamples] = useState<Record<string, boolean>>({});
  const prompts = CONVERSATION_BY_EPISODE[episodeId];

  const speak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-AR';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const answeredCount = prompts.filter(
    (p) => (progress.conversationNotes[p.id] ?? '').trim().length > 0
  ).length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2B1A17]/12 pb-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
            15 preguntas abiertas por capítulo · {answeredCount}/15 con tus notas
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            Conversación y debate
          </h1>
          <p className="text-sm text-[#5C433D]">
            Hacé clic en cualquier pregunta para ver la traducción al armenio, escribí tu opinión o abrí un ejemplo de respuesta en español.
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

      {/* Prompt List */}
      <div className="space-y-4">
        {prompts.map((item, idx) => {
          const sampleOpen = Boolean(openSamples[item.id]);
          const noteVal = progress.conversationNotes[item.id] ?? '';

          return (
            <article
              key={item.id}
              className="rounded-xl bg-white border border-[#2B1A17]/12 p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#9B7528] font-mono tabular-nums">
                    <span>Pregunta {String(idx + 1).padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>Capítulo {item.episodeId}</span>
                    {noteVal.trim().length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#2D6A4F] font-sans font-medium">
                          <Check className="w-3 h-3" />
                          Respondida
                        </span>
                      </>
                    )}
                  </div>

                  <ClickableSpanish
                    es={item.questionEs}
                    hy={item.questionHy}
                    className="font-editorial text-xl font-semibold text-[#2B1A17]"
                    showHint
                  />
                </div>

                <button
                  type="button"
                  onClick={() => speak(item.questionEs)}
                  className="p-2 rounded-lg text-[#5C433D] hover:text-[#6B1D2F] hover:bg-[#FAF5EE] transition-colors cursor-pointer shrink-0"
                  title="Escuchar pregunta"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Student personal answer textarea (persisted in localStorage) */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`note-${item.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C433D]"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#9B7528]" />
                  Tu respuesta en español (se guarda automáticamente):
                </label>
                <textarea
                  id={`note-${item.id}`}
                  rows={2}
                  value={noteVal}
                  onChange={(e) => onSaveNote(item.id, e.target.value)}
                  placeholder="Escribí aquí tus ideas o prepará tu respuesta oral..."
                  className="w-full rounded-lg bg-[#FAF5EE]/75 border border-[#2B1A17]/12 px-3.5 py-2.5 text-sm text-[#2B1A17] placeholder:text-[#5C433D]/55 focus:outline-none focus:border-[#6B1D2F] resize-y"
                />
              </div>

              {/* Ver ejemplo de respuesta */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setOpenSamples((prev) => ({
                      ...prev,
                      [item.id]: !prev[item.id],
                    }))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#6B1D2F]/30 text-xs font-semibold text-[#6B1D2F] hover:bg-[#F3DCE1]/45 transition-colors cursor-pointer"
                >
                  <BookOpenCheck className="w-4 h-4" />
                  {sampleOpen
                    ? 'Ocultar ejemplo de respuesta'
                    : 'Ver ejemplo de respuesta'}
                </button>

                {sampleOpen && (
                  <div className="mt-3 rounded-xl bg-[#FAF5EE] border border-[#C49A45]/45 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-[#9B7528]">
                      <span>Ejemplo de respuesta (toca el texto para ver el armenio)</span>
                      <button
                        type="button"
                        onClick={() => speak(item.sampleAnswerEs)}
                        className="inline-flex items-center gap-1 text-[#6B1D2F] hover:underline cursor-pointer font-medium"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Escuchar
                      </button>
                    </div>
                    <ClickableSpanish
                      es={item.sampleAnswerEs}
                      hy={item.sampleAnswerHy}
                      className="text-sm leading-relaxed text-[#2B1A17]"
                      showHint
                    />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
