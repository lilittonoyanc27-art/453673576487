import React, { useCallback, useEffect, useState } from 'react';
import { Menu, Play, X } from 'lucide-react';
import {
  loadProgress,
  markWordLearnedInProgress,
  recordQuizResult,
  saveProgress,
  toggleSavedWordInProgress,
  updateEpisodePosition,
} from './storage';
import { HomeView } from './HomeView';
import { VideoPlayerView } from './VideoPlayerView';
import { VocabularyView } from './VocabularyView';
import { ExercisesView } from './ExercisesView';
import { GrammarArgentinoView } from './GrammarArgentinoView';
import { ConversationView } from './ConversationView';
import { GamesView } from './GamesView';
import type { AppSection, EpisodeId, SavedWord, UserProgress } from './types';

const PRIMARY_NAV: { id: AppSection; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'video', label: 'Vídeos' },
  { id: 'vocabulario', label: 'Vocabulario' },
  { id: 'ejercicios', label: 'Ejercicios' },
  { id: 'juegos', label: 'Juegos' },
];

const SECONDARY_NAV: { id: AppSection; label: string }[] = [
  { id: 'argentino', label: 'Español argentino' },
  { id: 'gramatica', label: 'Gramática del episodio' },
  { id: 'conversacion', label: 'Conversación' },
];

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [section, setSection] = useState<AppSection>('inicio');
  const [activeEpisode, setActiveEpisode] = useState<EpisodeId>(
    () => loadProgress().lastEpisodeId
  );
  const [pendingSeek, setPendingSeek] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist every progress update locally
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleSelectEpisode = useCallback(
    (id: EpisodeId, targetSection?: AppSection) => {
      setActiveEpisode(id);
      setProgress((prev) => ({ ...prev, lastEpisodeId: id }));
      if (targetSection) {
        setSection(targetSection);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleNavigate = useCallback((next: AppSection) => {
    setSection(next);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePositionUpdate = useCallback(
    (episodeId: EpisodeId, seconds: number) => {
      setProgress((prev) => updateEpisodePosition(prev, episodeId, seconds));
    },
    []
  );

  const handleToggleSaveWord = useCallback((word: SavedWord) => {
    setProgress((prev) => toggleSavedWordInProgress(prev, word));
  }, []);

  const handleToggleLearned = useCallback((wordId: string) => {
    setProgress((prev) => markWordLearnedInProgress(prev, wordId));
  }, []);

  const handleRecordScore = useCallback(
    (taskKey: string, correct: number, total: number, points: number) => {
      setProgress((prev) =>
        recordQuizResult(prev, taskKey, correct, total, points)
      );
    },
    []
  );

  const handleSaveNote = useCallback((promptId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      conversationNotes: {
        ...prev.conversationNotes,
        [promptId]: text,
      },
    }));
  }, []);

  const handleJumpToVideo = useCallback((epId: EpisodeId, seconds: number) => {
    setActiveEpisode(epId);
    setPendingSeek(seconds);
    setSection('video');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF5EE] text-[#2B1A17] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF5EE]/95 backdrop-blur-sm border-b border-[#2B1A17]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('inicio')}
            className="font-editorial text-xl font-bold tracking-tight text-[#6B1D2F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            MUÑECA BRAVA
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A332D]"
          >
            {PRIMARY_NAV.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#6B1D2F] border-[#6B1D2F] font-semibold'
                      : 'border-transparent hover:text-[#6B1D2F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectEpisode(activeEpisode, 'video')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#6B1D2F] text-[#FAF5EE] text-xs font-semibold hover:bg-[#4E1221] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Capítulo {activeEpisode}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menú"
              className="md:hidden p-2 rounded-lg text-[#2B1A17] hover:bg-[#F3E9DC] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#2B1A17]/10 bg-[#FAF5EE] px-4 py-3 space-y-1">
            {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  section === item.id
                    ? 'bg-[#6B1D2F] text-[#FAF5EE]'
                    : 'text-[#2B1A17] hover:bg-[#F3E9DC]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Secondary Study Workspace Sub-navigation Bar (below header) */}
      <div className="border-b border-[#2B1A17]/8 bg-[#F3E9DC]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-5 text-xs font-medium text-[#5C433D]">
            {SECONDARY_NAV.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#6B1D2F] font-semibold underline decoration-[#C49A45] underline-offset-4'
                      : 'hover:text-[#6B1D2F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs text-[#5C433D] font-mono tabular-nums shrink-0">
            <span>Cap. {activeEpisode}</span>
            <span aria-hidden="true">·</span>
            <span>{progress.savedWords.length} palabras</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#6B1D2F] font-semibold">{progress.totalPoints} pts</span>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-8">
        {section === 'inicio' && (
          <HomeView
            progress={progress}
            activeEpisode={activeEpisode}
            onSelectEpisode={handleSelectEpisode}
            onNavigate={handleNavigate}
          />
        )}

        {section === 'video' && (
          <VideoPlayerView
            episodeId={activeEpisode}
            initialSeekSeconds={pendingSeek}
            onClearInitialSeek={() => setPendingSeek(null)}
            onSelectEpisode={(id) => handleSelectEpisode(id)}
            progress={progress}
            onPositionUpdate={handlePositionUpdate}
            onToggleSaveWord={handleToggleSaveWord}
          />
        )}

        {section === 'vocabulario' && (
          <VocabularyView
            episodeId={activeEpisode}
            onSelectEpisode={(id) => handleSelectEpisode(id)}
            progress={progress}
            onToggleSaveWord={handleToggleSaveWord}
            onToggleLearned={handleToggleLearned}
            onJumpToVideo={handleJumpToVideo}
          />
        )}

        {section === 'ejercicios' && (
          <ExercisesView
            episodeId={activeEpisode}
            onSelectEpisode={(id) => handleSelectEpisode(id)}
            progress={progress}
            onRecordScore={handleRecordScore}
            onJumpToVideo={handleJumpToVideo}
          />
        )}

        {(section === 'argentino' || section === 'gramatica') && (
          <GrammarArgentinoView
            mode={section}
            episodeId={activeEpisode}
            onSelectEpisode={(id) => handleSelectEpisode(id)}
            onJumpToVideo={handleJumpToVideo}
          />
        )}

        {section === 'conversacion' && (
          <ConversationView
            episodeId={activeEpisode}
            onSelectEpisode={(id) => handleSelectEpisode(id)}
            progress={progress}
            onSaveNote={handleSaveNote}
          />
        )}

        {section === 'juegos' && (
          <GamesView
            episodeId={activeEpisode}
            onRecordScore={handleRecordScore}
            onJumpToVideo={handleJumpToVideo}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#2B1A17]/10 bg-[#F3E9DC]/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5C433D]">
          <p className="font-editorial text-sm text-[#6B1D2F]">
            MUÑECA BRAVA — Aprende español con Mili e Ivo
          </p>
          <p>
            Capítulos 26, 27 y 28 · Subtítulos completos sincronizados con traducción al armenio
          </p>
        </div>
      </footer>
    </div>
  );
}
