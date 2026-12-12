import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Play,
  Search,
  Trash2,
  Volume2,
} from 'lucide-react';
import { EPISODES } from './episodesMeta';
import { VOCABULARY_BY_EPISODE } from './vocabData';
import type { EpisodeId, SavedWord, UserProgress, VocabItem } from './types';

interface VocabularyViewProps {
  episodeId: EpisodeId;
  onSelectEpisode: (id: EpisodeId) => void;
  progress: UserProgress;
  onToggleSaveWord: (word: SavedWord) => void;
  onToggleLearned: (wordId: string) => void;
  onJumpToVideo: (episodeId: EpisodeId, seconds: number) => void;
}

export const VocabularyView: React.FC<VocabularyViewProps> = ({
  episodeId,
  onSelectEpisode,
  progress,
  onToggleSaveWord,
  onToggleLearned,
  onJumpToVideo,
}) => {
  const [viewMode, setViewMode] = useState<'episodio' | 'personal'>('episodio');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const episodeWords = VOCABULARY_BY_EPISODE[episodeId];

  const categories = useMemo(() => {
    const set = new Set<string>();
    episodeWords.forEach((w) => set.add(w.category));
    return ['Todas', ...Array.from(set)];
  }, [episodeWords]);

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return episodeWords.filter((w) => {
      if (categoryFilter !== 'Todas' && w.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        w.es.toLowerCase().includes(q) ||
        w.exampleEs.toLowerCase().includes(q)
      );
    });
  }, [episodeWords, search, categoryFilter]);

  const isSaved = (es: string) =>
    progress.savedWords.some((w) => w.es.toLowerCase() === es.toLowerCase());

  const speakWord = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-AR';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const learnedInEpisode = episodeWords.filter((w) =>
    progress.learnedWordIds.includes(w.id)
  ).length;

  return (
    <div className="space-y-6 pb-16">
      {/* Header + Episode Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#2B1A17]/12 pb-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.14em] text-[#9B7528] font-medium">
            Vocabulario real de los diálogos · 40 palabras por capítulo
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#2B1A17]">
            Vocabulario y expresiones
          </h1>
          <p className="text-sm text-[#5C433D]">
            Hacé clic en cualquier palabra en español para abrir su traducción al armenio, explicación y ejemplo del capítulo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('episodio')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'episodio'
                ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                : 'bg-white border border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]'
            }`}
          >
            Del capítulo ({episodeWords.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('personal')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'personal'
                ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                : 'bg-white border border-[#2B1A17]/15 text-[#2B1A17] hover:border-[#6B1D2F]'
            }`}
          >
            Mi diccionario ({progress.savedWords.length})
          </button>
        </div>
      </div>

      {viewMode === 'episodio' ? (
        <>
          {/* Episode tabs + search + category */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {EPISODES.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => {
                    onSelectEpisode(ep.id);
                    setExpandedId(null);
                    setCategoryFilter('Todas');
                  }}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    ep.id === episodeId
                      ? 'bg-[#2B1A17] text-[#FAF5EE]'
                      : 'bg-white border border-[#2B1A17]/15 text-[#4A332D] hover:border-[#6B1D2F]'
                  }`}
                >
                  {ep.title}
                </button>
              ))}
              <span className="text-xs text-[#5C433D] ml-1 font-mono tabular-nums">
                {learnedInEpisode}/40 aprendidas
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#5C433D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar palabra..."
                  className="pl-9 pr-3 py-2 text-sm rounded-lg bg-white border border-[#2B1A17]/15 text-[#2B1A17] focus:outline-none focus:border-[#6B1D2F] w-56"
                />
              </div>
              <div className="flex items-center gap-1 bg-white border border-[#2B1A17]/12 rounded-lg p-1 overflow-x-auto">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                        : 'text-[#5C433D] hover:text-[#2B1A17]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Vocabulary Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredWords.map((item: VocabItem, idx: number) => {
              const isOpen = expandedId === item.id;
              const saved = isSaved(item.es);
              const learned = progress.learnedWordIds.includes(item.id);

              return (
                <div
                  key={item.id}
                  className={`rounded-xl bg-white border transition-colors p-5 ${
                    isOpen
                      ? 'border-[#6B1D2F] shadow-sm'
                      : 'border-[#2B1A17]/12 hover:border-[#C49A45]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      className="text-left flex-1 cursor-pointer group"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#9B7528] mb-1">
                        <span className="font-mono tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.time}</span>
                        {learned && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#2D6A4F] font-semibold">Aprendida</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-editorial text-xl font-semibold text-[#2B1A17] group-hover:text-[#6B1D2F] transition-colors">
                        {item.es}
                      </h3>
                      {!isOpen && (
                        <p className="text-xs text-[#5C433D] mt-1">
                          Toca para abrir traducción al armenio, explicación y ejemplo
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => speakWord(item.es)}
                      className="p-2 rounded-lg text-[#5C433D] hover:text-[#6B1D2F] hover:bg-[#FAF5EE] transition-colors cursor-pointer shrink-0"
                      title="Escuchar pronunciación"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-[#2B1A17]/10 space-y-3.5">
                      <div className="rounded-lg bg-[#F3DCE1]/55 border border-[#C47A8A]/35 px-3.5 py-2.5">
                        <p className="font-hy text-base font-semibold text-[#6B1D2F]">
                          {item.hy}
                        </p>
                      </div>

                      <div className="space-y-1 text-sm">
                        <p className="text-[#2B1A17] leading-relaxed">{item.explanationEs}</p>
                        <p className="font-hy text-xs text-[#5C433D] leading-relaxed">
                          {item.explanationHy}
                        </p>
                      </div>

                      <div className="rounded-lg bg-[#FAF5EE] p-3.5 space-y-1">
                        <p className="text-xs text-[#9B7528] font-medium">
                          Ejemplo del Capítulo {item.episodeId} ({item.time})
                        </p>
                        <p className="font-editorial italic text-base text-[#2B1A17]">
                          «{item.exampleEs}»
                        </p>
                        <p className="font-hy text-xs text-[#6B1D2F]">{item.exampleHy}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSaveWord({
                              id: item.id,
                              es: item.es,
                              hy: item.hy,
                              exampleEs: item.exampleEs,
                              episodeId: item.episodeId,
                              savedAt: Date.now(),
                            })
                          }
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            saved
                              ? 'bg-[#C49A45] text-[#2B1A17]'
                              : 'bg-[#6B1D2F] text-[#FAF5EE] hover:bg-[#4E1221]'
                          }`}
                        >
                          {saved ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5" />
                              Guardada en mi diccionario
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" />
                              Guardar palabra
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleLearned(item.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                            learned
                              ? 'border-[#2D6A4F] bg-[#2D6A4F]/10 text-[#2D6A4F]'
                              : 'border-[#2B1A17]/15 text-[#4A332D] hover:border-[#6B1D2F]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {learned ? 'Dominada' : 'Marcar aprendida'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onJumpToVideo(item.episodeId, item.seconds)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#2B1A17]/15 text-xs font-medium text-[#6B1D2F] hover:bg-[#FAF5EE] transition-colors cursor-pointer whitespace-nowrap ml-auto"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Ver en {item.time}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* PERSONAL DICTIONARY VIEW */
        <div className="space-y-4">
          {progress.savedWords.length === 0 ? (
            <div className="rounded-xl bg-white border border-[#2B1A17]/12 p-10 text-center space-y-3">
              <p className="font-editorial text-xl text-[#2B1A17]">
                Tu diccionario personal todavía está vacío
              </p>
              <p className="text-sm text-[#5C433D] max-w-md mx-auto">
                Podés guardar palabras desde los subtítulos interactivos del vídeo o usando el botón «Guardar palabra» en el vocabulario de cada capítulo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {progress.savedWords.map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl bg-white border border-[#2B1A17]/12 p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-xs text-[#9B7528]">Capítulo {w.episodeId}</span>
                    <h3 className="font-editorial text-xl font-semibold text-[#2B1A17]">
                      {w.es}
                    </h3>
                    <p className="font-hy text-sm font-medium text-[#6B1D2F]">{w.hy}</p>
                    {w.exampleEs && (
                      <p className="text-xs italic text-[#5C433D] pt-1">«{w.exampleEs}»</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakWord(w.es)}
                      className="p-2 rounded-lg text-[#5C433D] hover:text-[#6B1D2F] cursor-pointer"
                      title="Escuchar"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSaveWord(w)}
                      className="p-2 rounded-lg text-[#5C433D] hover:text-[#6B1D2F] cursor-pointer"
                      title="Quitar de mi diccionario"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
