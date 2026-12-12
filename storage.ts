import type { EpisodeId, SavedWord, UserProgress } from './types';

const STORAGE_KEY = 'muneca_brava_espanol_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  lastEpisodeId: 26,
  positions: {
    26: 0,
    27: 0,
    28: 0,
  },
  savedWords: [],
  learnedWordIds: [],
  quizResults: {},
  totalPoints: 0,
  completedTasks: [],
  conversationNotes: {},
};

export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, positions: { ...DEFAULT_PROGRESS.positions } };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      lastEpisodeId: parsed.lastEpisodeId === 27 || parsed.lastEpisodeId === 28 ? parsed.lastEpisodeId : 26,
      positions: {
        26: parsed.positions?.[26] ?? 0,
        27: parsed.positions?.[27] ?? 0,
        28: parsed.positions?.[28] ?? 0,
      },
      savedWords: Array.isArray(parsed.savedWords) ? parsed.savedWords : [],
      learnedWordIds: Array.isArray(parsed.learnedWordIds) ? parsed.learnedWordIds : [],
      quizResults: parsed.quizResults && typeof parsed.quizResults === 'object' ? parsed.quizResults : {},
      totalPoints: typeof parsed.totalPoints === 'number' ? parsed.totalPoints : 0,
      completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
      conversationNotes: parsed.conversationNotes && typeof parsed.conversationNotes === 'object' ? parsed.conversationNotes : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS, positions: { ...DEFAULT_PROGRESS.positions } };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function toggleSavedWordInProgress(progress: UserProgress, word: SavedWord): UserProgress {
  const exists = progress.savedWords.some(
    (w) => w.es.toLowerCase() === word.es.toLowerCase()
  );
  const savedWords = exists
    ? progress.savedWords.filter((w) => w.es.toLowerCase() !== word.es.toLowerCase())
    : [word, ...progress.savedWords];
  return {
    ...progress,
    savedWords,
  };
}

export function markWordLearnedInProgress(progress: UserProgress, wordId: string): UserProgress {
  const exists = progress.learnedWordIds.includes(wordId);
  const learnedWordIds = exists
    ? progress.learnedWordIds.filter((id) => id !== wordId)
    : [...progress.learnedWordIds, wordId];
  return {
    ...progress,
    learnedWordIds,
    totalPoints: exists ? Math.max(0, progress.totalPoints - 5) : progress.totalPoints + 5,
  };
}

export function updateEpisodePosition(
  progress: UserProgress,
  episodeId: EpisodeId,
  seconds: number
): UserProgress {
  return {
    ...progress,
    lastEpisodeId: episodeId,
    positions: {
      ...progress.positions,
      [episodeId]: Math.floor(seconds),
    },
  };
}

export function recordQuizResult(
  progress: UserProgress,
  taskKey: string,
  correct: number,
  total: number,
  pointsEarned: number
): UserProgress {
  const prev = progress.quizResults[taskKey];
  const bestScore = prev ? Math.max(prev.bestScore, correct) : correct;
  const completedTasks = progress.completedTasks.includes(taskKey)
    ? progress.completedTasks
    : [...progress.completedTasks, taskKey];
  return {
    ...progress,
    quizResults: {
      ...progress.quizResults,
      [taskKey]: {
        correct,
        total,
        bestScore,
        completedAt: Date.now(),
      },
    },
    completedTasks,
    totalPoints: progress.totalPoints + pointsEarned,
  };
}
