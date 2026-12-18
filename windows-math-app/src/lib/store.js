// Saves progress on this computer (Electron keeps localStorage in the app's data folder).
import { todayKey, daysBetween } from './util.js';

const KEY = 'mathliftoff.v1';

const DEFAULTS = () => ({
  version: 1,
  name: '',
  xp: 0,
  streak: { count: 0, best: 0, lastDay: null },
  days: {}, // 'YYYY-MM-DD' -> xp earned that day
  lessons: {}, // lessonId -> { done, stars, best, plays, correct, total, selfCheck, lastDone }
  challenges: {}, // unitId -> { best, passed, lastDone }
  lastLesson: null,
  settings: { sound: true, readAloud: true, textSize: 'normal', dailyGoal: 50 },
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS();
    const saved = JSON.parse(raw);
    const d = DEFAULTS();
    return { ...d, ...saved, settings: { ...d.settings, ...(saved.settings || {}) }, streak: { ...d.streak, ...(saved.streak || {}) } };
  } catch {
    return DEFAULTS();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable: keep going in memory */
  }
  listeners.forEach((fn) => fn(state));
}

export const store = {
  get: () => state,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  setName(name) {
    state.name = name.trim().slice(0, 24);
    save();
  },
  setSetting(key, value) {
    state.settings[key] = value;
    save();
  },
  /** Add XP for today and keep the day streak going. */
  addXp(amount) {
    const today = todayKey();
    state.xp += amount;
    state.days[today] = (state.days[today] || 0) + amount;
    const last = state.streak.lastDay;
    if (last !== today) {
      const gap = last ? daysBetween(last, today) : null;
      state.streak.count = gap === 1 ? state.streak.count + 1 : 1;
      state.streak.lastDay = today;
      state.streak.best = Math.max(state.streak.best, state.streak.count);
    }
    save();
  },
  /** Streak shown on screen: 0 if a day was missed. */
  currentStreak() {
    const last = state.streak.lastDay;
    if (!last) return 0;
    const gap = daysBetween(last, todayKey());
    return gap <= 1 ? state.streak.count : 0;
  },
  todayXp() {
    return state.days[todayKey()] || 0;
  },
  lesson(id) {
    return state.lessons[id] || null;
  },
  recordLesson(id, { correct, total, practiceOnly }) {
    const prev = state.lessons[id] || { done: false, stars: 0, best: 0, plays: 0, correct: 0, total: 0 };
    const acc = total ? correct / total : 1;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    state.lessons[id] = {
      ...prev,
      done: prev.done || !practiceOnly,
      stars: practiceOnly && !prev.done ? prev.stars : Math.max(prev.stars, stars),
      best: Math.max(prev.best, acc),
      last: acc,
      plays: prev.plays + 1,
      correct: prev.correct + correct,
      total: prev.total + total,
      lastDone: todayKey(),
    };
    if (!practiceOnly) state.lastLesson = id;
    save();
    return { stars, acc };
  },
  setSelfCheck(id, value) {
    state.lessons[id] = { ...(state.lessons[id] || { done: false, stars: 0, best: 0, plays: 0, correct: 0, total: 0 }), selfCheck: value };
    save();
  },
  recordChallenge(unitId, score, total) {
    const prev = state.challenges[unitId] || { best: 0, passed: false };
    const pct = total ? score / total : 0;
    state.challenges[unitId] = { best: Math.max(prev.best, pct), passed: prev.passed || pct >= 0.8, last: pct, lastDone: todayKey() };
    save();
    return state.challenges[unitId];
  },
  reset() {
    const settings = state.settings;
    state = DEFAULTS();
    state.settings = settings;
    save();
  },
};

/** Level from XP: each level needs a little more XP than the last. */
export function levelInfo(xp) {
  let level = 1;
  let need = 100;
  let left = xp;
  while (left >= need) {
    left -= need;
    level++;
    need = 100 + (level - 1) * 25;
  }
  return { level, into: left, need };
}
