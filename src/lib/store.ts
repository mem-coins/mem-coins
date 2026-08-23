import { COURSES } from "./data";

export interface User {
  name: string;
  email: string;
  password: string;
  refCode: string;
  discount: number; // 0..1, 10% за приглашение друга
  createdAt: number;
}

export interface Subscription {
  planId: string;
  startedAt: number;
  expiresAt: number;
}

export interface UserData {
  sub: Subscription | null;
  lessonsDone: Record<string, boolean>;
  starsAwarded: boolean;
  notify: boolean;
}

export type View = "home" | "courses" | "profile" | "help";

const USERS_KEY = "memscoin:users";
const SESSION_KEY = "memscoin:session";
const dataKey = (email: string) => `memscoin:data:${email.toLowerCase()}`;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function loadUsers(): User[] {
  return read<User[]>(USERS_KEY, []);
}

export function saveUsers(users: User[]) {
  write(USERS_KEY, users);
}

export function getSession(): string | null {
  return read<string | null>(SESSION_KEY, null);
}

export function setSession(email: string | null) {
  if (email === null) {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  write(SESSION_KEY, email);
}

export function defaultData(): UserData {
  return { sub: null, lessonsDone: {}, starsAwarded: false, notify: true };
}

export function loadUserData(email: string): UserData {
  const d = read<UserData | null>(dataKey(email), null);
  return d ? { ...defaultData(), ...d } : defaultData();
}

export function saveUserData(email: string, data: UserData) {
  write(dataKey(email), data);
}

export function genRefCode(email: string): string {
  let h = 7;
  for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) >>> 0;
  return "MEMS-" + (1000 + (h % 9000));
}

export function isSubActive(sub: Subscription | null): boolean {
  return !!sub && sub.expiresAt > Date.now();
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`;
}

export function formatPrice(price: number, discount = 0): string {
  const final = Math.round(price * (1 - discount));
  return final === 0 ? "0₽" : `${final.toLocaleString("ru-RU")}₽`;
}

export const ALL_LESSONS = COURSES.flatMap((c) => c.lessons.map((l) => l.id));
export const TOTAL_LESSONS = ALL_LESSONS.length;

export function lessonKey(courseId: string, lessonId: string) {
  return `${courseId}:${lessonId}`;
}

export function courseProgress(courseId: string, done: Record<string, boolean>): number {
  const course = COURSES.find((c) => c.id === courseId);
  if (!course) return 0;
  const total = course.lessons.length;
  const finished = course.lessons.filter((l) => done[lessonKey(courseId, l.id)]).length;
  return total === 0 ? 0 : Math.round((finished / total) * 100);
}

export function totalProgress(done: Record<string, boolean>): number {
  const finished = ALL_LESSONS.filter((l) =>
    COURSES.some((c) => done[lessonKey(c.id, l)])
  ).length;
  return TOTAL_LESSONS === 0 ? 0 : Math.round((finished / TOTAL_LESSONS) * 100);
}

export function allCoursesDone(done: Record<string, boolean>): boolean {
  return ALL_LESSONS.every((l) =>
    COURSES.some((c) => done[lessonKey(c.id, l)])
  );
}
