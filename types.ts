export type EpisodeId = 26 | 27 | 28;

export type AppSection =
  | 'inicio'
  | 'video'
  | 'vocabulario'
  | 'ejercicios'
  | 'argentino'
  | 'gramatica'
  | 'conversacion'
  | 'juegos';

export type ExerciseTab = 'comprension' | 'verdadero' | 'quien' | 'completa';

export interface SubtitleLine {
  id: number;
  time: string;
  seconds: number;
  es: string;
  hy: string;
  needsReview?: boolean;
}

export type RawSubtitleTuple = [string, string, string, boolean?];

export function parseTimeToSeconds(time: string): number {
  const parts = time.split(':').map((p) => parseInt(p, 10));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

export function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function buildSubtitles(raw: RawSubtitleTuple[]): SubtitleLine[] {
  return raw.map((item, idx) => ({
    id: idx + 1,
    time: item[0].length === 4 ? `0${item[0]}` : item[0],
    seconds: parseTimeToSeconds(item[0]),
    es: item[1],
    hy: item[2],
    needsReview: Boolean(item[3]),
  }));
}

export interface EpisodeMeta {
  id: EpisodeId;
  title: string;
  subtitle: string;
  youtubeId: string;
  youtubeUrl: string;
  durationLabel: string;
  totalLines: number;
  synopsisEs: string;
  synopsisHy: string;
  featuredQuoteEs: string;
  featuredQuoteHy: string;
  featuredTime: string;
  accentTone: string;
}

export interface VocabItem {
  id: string;
  episodeId: EpisodeId;
  es: string;
  hy: string;
  explanationEs: string;
  explanationHy: string;
  exampleEs: string;
  exampleHy: string;
  time: string;
  seconds: number;
  category: string;
}

export interface ComprehensionQuestion {
  id: string;
  episodeId: EpisodeId;
  questionEs: string;
  questionHy: string;
  options: { es: string; hy: string }[];
  correctIndex: number;
  explanationEs: string;
  explanationHy: string;
  time: string;
  seconds: number;
}

export interface TrueFalseQuestion {
  id: string;
  episodeId: EpisodeId;
  statementEs: string;
  statementHy: string;
  isTrue: boolean;
  explanationEs: string;
  explanationHy: string;
  time: string;
  seconds: number;
}

export type CharacterName =
  | 'Milagros'
  | 'Ivo'
  | 'Lina'
  | 'Angélica'
  | 'Federico'
  | 'Luisa'
  | 'Bernardo'
  | 'Padre Manuel'
  | 'Victoria'
  | 'Andrea';

export interface WhoSaidItQuestion {
  id: string;
  episodeId: EpisodeId;
  quoteEs: string;
  quoteHy: string;
  speaker: CharacterName;
  options: CharacterName[];
  contextEs: string;
  contextHy: string;
  time: string;
  seconds: number;
}

export interface FillBlankQuestion {
  id: string;
  episodeId: EpisodeId;
  sentenceWithBlank: string;
  fullSentenceEs: string;
  sentenceHy: string;
  options: string[];
  correctAnswer: string;
  hintHy: string;
  time: string;
  seconds: number;
}

export interface GrammarPoint {
  id: string;
  episodeId: EpisodeId;
  topic: string;
  topicHy: string;
  exampleEs: string;
  exampleHy: string;
  highlight: string;
  explanationEs: string;
  explanationHy: string;
  time: string;
  seconds: number;
}

export interface ConversationPrompt {
  id: string;
  episodeId: EpisodeId;
  questionEs: string;
  questionHy: string;
  sampleAnswerEs: string;
  sampleAnswerHy: string;
}

export interface SavedWord {
  id: string;
  es: string;
  hy: string;
  exampleEs?: string;
  episodeId: EpisodeId;
  savedAt: number;
}

export interface QuizScoreRecord {
  correct: number;
  total: number;
  bestScore: number;
  completedAt: number;
}

export interface UserProgress {
  lastEpisodeId: EpisodeId;
  positions: Record<EpisodeId, number>;
  savedWords: SavedWord[];
  learnedWordIds: string[];
  quizResults: Record<string, QuizScoreRecord>;
  totalPoints: number;
  completedTasks: string[];
  conversationNotes: Record<string, string>;
}
