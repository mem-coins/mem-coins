import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Auth from "./views/Auth";
import Home from "./views/Home";
import Courses from "./views/Courses";
import Profile from "./views/Profile";
import Help from "./views/Help";
import {
  getSession, setSession, loadUsers, saveUsers, loadUserData, saveUserData,
  isSubActive, allCoursesDone, lessonKey,
  type User, type UserData, type View,
} from "./lib/store";
import { STARS_REWARD, TG_BOT_URL, TG_BOT_NAME, type Plan } from "./lib/data";
import { TickerTape } from "./components/ui";
import {
  Logo, IconStar, IconMenu, IconX, IconSend, IconCheck, IconArrow,
  IconUser, IconCandles, IconGear,
} from "./components/icons";

interface Toast {
  id: number;
  text: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<UserData | null>(null);
  const [view, setView] = useState<View>("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [payPlan, setPayPlan] = useState<Plan | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  /* ---------- session bootstrap ---------- */
  useEffect(() => {
    const email = getSession();
    if (!email) return;
    const u = loadUsers().find((x) => x.email === email);
    if (u) {
      setUser(u);
      setData(loadUserData(u.email));
    } else {
      setSession(null);
    }
  }, []);

  /* ---------- persistence ---------- */
  useEffect(() => {
    if (user && data) saveUserData(user.email, data);
  }, [user, data]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setMenuOpen(false);
  }, [view]);

  const toast = useCallback((text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-3), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  /* ---------- stars reward: за 3 курса — 1000 звёзд, один раз, навсегда ---------- */
  useEffect(() => {
    if (user && data && allCoursesDone(data.lessonsDone) && !data.starsAwarded) {
      setData({ ...data, starsAwarded: true });
      toast(`+${STARS_REWARD} звёзд! Награда за 3 курса — одноразово и навсегда`);
    }
  }, [user, data, toast]);

  /* ---------- handlers ---------- */
  const handleAuth = (u: User) => {
    setUser(u);
    setData(loadUserData(u.email));
    setView("home");
    toast(`Добро пожаловать, ${u.name}! Магазин открыт`);
    if (u.discount > 0) toast("Код друга применён — скидка 10% на тарифы");
  };

  const handleToggleLesson = (courseId: string, lessonId: string) => {
    if (!data || !isSubActive(data.sub)) return;
    const key = lessonKey(courseId, lessonId);
    const lessonsDone = { ...data.lessonsDone, [key]: !data.lessonsDone[key] };
    setData({ ...data, lessonsDone });
  };

  const handlePaymentSuccess = (plan: Plan) => {
    if (!data) return;
    const now = Date.now();
    const base = data.sub && data.sub.expiresAt > now ? data.sub.expiresAt : now;
    setData({
      ...data,
      sub: { planId: plan.id, startedAt: now, expiresAt: base + plan.days * 86400000 },
    });
    toast(
      plan.price === 0
        ? "Бесплатная неделя активна — курсы открыты!"
        : `Оплата прошла — тариф «${plan.name}» активен, курсы открыты!`
    );
  };

  const handleUpdateName = (name: string) => {
    if (!user) return;
    const updated = { ...user, name };
    const users = loadUsers().map((u) => (u.email === user.email ? updated : u));
    saveUsers(users);
    setUser(updated);
  };

  const handleLogout = () => {
    setSession(null);
    setUser(null);
    setData(null);
    setView("home");
  };

  const handleReset = () => {
    if (!data) return;
    setData({ ...data, lessonsDone: {}, starsAwarded: data.starsAwarded });
  };

  /* ---------- auth wall ---------- */
  if (!user || !data) {
    return (
      <>
        <Background />
        <Auth onAuth={handleAuth} />
        <Toasts toasts={toasts} />
      </>
    );
  }

  const unlocked = isSubActive(data.sub);
  const stars = data.starsAwarded ? STARS_REWARD : 0;

  const navLinks: { id: View; label: string; icon: ReactNode }[] = [
    { id: "profile", label: "Профиль", icon: <IconUser className="w-4 h-4" /> },
    { id: "courses", label: "Курсы", icon: <IconCandles className="w-4 h-4" /> },
    { id: "help", label: "Помощь", icon: <IconGear className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Background />
      <TickerTape />

      {/* ---------- nav ---------- */}
      <header className="sticky top-0 z-40 bg-night-900/85 backdrop-blur-md border-b border-line-soft">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center gap-6">
          <button onClick={() => setView("home")} className="flex items-center gap-2.5 group">
            <Logo className="w-9 h-9 group-hover:rotate-[20deg] transition-transform duration-300" />
            <span className="font-display font-bold tracking-wide text-sm sm:text-base leading-none">
              МЕМ КОИНЫ
              <span className="hidden sm:block text-[0.55rem] text-fog tracking-[0.3em] uppercase mt-0.5">магазин</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-1 ml-6">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => setView(l.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-display text-xs uppercase tracking-wider transition-all ${
                  view === l.id
                    ? "bg-lime/10 text-lime border border-lime/30"
                    : "text-fog hover:text-snow hover:bg-night-800 border border-transparent"
                }`}
              >
                {l.icon}
                {l.label}
              </button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={() => setView("profile")}
              className="hidden sm:inline-flex items-center gap-2 border border-star/40 bg-star/[0.06] text-star rounded-full px-4 py-1.5 font-display text-xs tracking-wider hover:bg-star/15 transition-colors"
              title="Личная валюта — звёзды"
            >
              <IconStar className="w-3.5 h-3.5" />
              {stars > 0 ? stars.toLocaleString("ru-RU") : "—"}
            </button>
            <button
              onClick={() => setView("profile")}
              className="flex items-center gap-2.5 group"
              title="Личный кабинет"
            >
              <span className="w-9 h-9 rounded-full bg-night-700 border border-line group-hover:border-lime/60 flex items-center justify-center font-display font-bold text-sm text-lime transition-colors">
                {user.name[0]?.toUpperCase()}
              </span>
              <span className="hidden lg:block text-sm font-medium max-w-28 truncate">{user.name}</span>
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded-lg border border-line flex items-center justify-center text-fog hover:text-snow transition-colors"
              aria-label="Меню"
            >
              {menuOpen ? <IconX className="w-5 h-5" /> : <IconMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden border-t border-line-soft bg-night-850 px-5 py-4 space-y-2 rise-fade">
            {navLinks.map((l) => (
              <button
                key={l.id}
                onClick={() => setView(l.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-display text-sm uppercase tracking-wider transition-colors ${
                  view === l.id ? "bg-lime/10 text-lime" : "text-fog hover:text-snow hover:bg-night-800"
                }`}
              >
                {l.icon}
                {l.label}
              </button>
            ))}
            <div className="flex items-center gap-2 px-4 pt-2 text-star text-sm">
              <IconStar className="w-4 h-4" />
              Звёзды: {stars > 0 ? stars.toLocaleString("ru-RU") : "пока 0 — пройди 3 курса"}
            </div>
          </nav>
        )}
      </header>

      {/* ---------- view ---------- */}
      <main className="flex-1">
        {view === "home" && (
          <Home user={user} data={data} go={setView} onBuy={setPayPlan} toast={toast} />
        )}
        {view === "courses" && (
          <Courses data={data} onToggle={handleToggleLesson} onBuy={setPayPlan} />
        )}
        {view === "profile" && (
          <Profile
            user={user}
            data={data}
            toast={toast}
            onUpdateName={handleUpdateName}
            onToggleNotify={() => setData({ ...data, notify: !data.notify })}
            onLogout={handleLogout}
            onReset={handleReset}
          />
        )}
        {view === "help" && <Help />}
      </main>

      {/* ---------- footer ---------- */}
      <footer className="border-t border-line-soft bg-night-950/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_auto]">
          <div>
            <div className="flex items-center gap-3">
              <Logo className="w-10 h-10" />
              <div className="font-display font-bold tracking-wide">МЕМ КОИНЫ</div>
            </div>
            <p className="text-fog text-sm leading-relaxed mt-4 max-w-xs">
              Магазин курсов по бирже: за руку от нуля до первой сделки. Старт — с 500₽.
            </p>
            <a
              href={TG_BOT_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2.5 bg-night-800 border border-ice/40 hover:border-ice text-ice rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider transition-all hover:-translate-y-0.5"
            >
              <IconSend className="w-4 h-4" />
              {TG_BOT_NAME}
            </a>
          </div>

          <div>
            <div className="font-display text-xs uppercase tracking-[0.25em] text-fog-dim mb-4">кабинет</div>
            <div className="space-y-2.5">
              {navLinks.map((l) => (
                <button key={l.id} onClick={() => setView(l.id)} className="block text-fog hover:text-lime transition-colors text-sm">
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-display text-xs uppercase tracking-[0.25em] text-fog-dim mb-4">цены</div>
            <div className="space-y-2.5 text-sm text-fog">
              <div className="flex justify-between gap-4"><span>Неделя</span><span className="text-lime">0₽</span></div>
              <div className="flex justify-between gap-4"><span>Месяц</span><span className="text-snow">119₽</span></div>
              <div className="flex justify-between gap-4"><span>6 месяцев</span><span className="text-snow">500₽</span></div>
              <div className="flex justify-between gap-4"><span>1 год</span><span className="text-snow">1119₽</span></div>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-4">
            <span className="font-display font-extrabold text-4xl text-outline">16+</span>
            <span className="text-fog-dim text-xs">
              {unlocked ? "курсы открыты" : "курс открывается после оплаты"}
            </span>
          </div>
        </div>
        <div className="border-t border-line-soft">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-fog-dim">
            <span>© 2026 Магазин Мем Коины</span>
            <span>Торговля на бирже связана с риском — начинай с суммы, которую не страшно потерять.</span>
            <button onClick={() => setView("help")} className="ml-auto hover:text-fog transition-colors">
              Помощь
            </button>
          </div>
        </div>
      </footer>

      {/* ---------- pay modal ---------- */}
      {payPlan && (
        <PayModal
          plan={payPlan}
          discount={user.discount}
          onClose={() => setPayPlan(null)}
          onSuccess={() => handlePaymentSuccess(payPlan)}
          goCourses={() => {
            setPayPlan(null);
            setView("courses");
          }}
        />
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}

/* ================= background ================= */

function Background() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-night-900" />
      <div className="absolute inset-0 bg-grid-layer" />
      <div className="absolute -top-48 right-[-12rem] w-[44rem] h-[44rem] glow-lime" />
      <div className="absolute bottom-[-14rem] left-[-12rem] w-[40rem] h-[40rem] glow-tang" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] glow-ice opacity-70" />
      <div className="absolute inset-0 noise-layer" />
    </div>
  );
}

/* ================= toasts ================= */

function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-6 right-5 z-[70] space-y-3 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-in flex items-start gap-3 bg-night-800 border border-lime/40 rounded-xl px-5 py-4 shadow-[0_18px_50px_-16px_rgba(0,0,0,0.7)]"
        >
          <span className="w-6 h-6 rounded-full bg-lime/15 border border-lime/50 text-lime flex items-center justify-center shrink-0 mt-0.5">
            <IconStar className="w-3.5 h-3.5" />
          </span>
          <p className="text-sm text-snow leading-snug">{t.text}</p>
        </div>
      ))}
    </div>
  );
}

/* ================= pay modal ================= */

interface PayModalProps {
  plan: Plan;
  discount: number;
  onClose: () => void;
  onSuccess: () => void;
  goCourses: () => void;
}

function PayModal({ plan, discount, onClose, onSuccess, goCourses }: PayModalProps) {
  const [phase, setPhase] = useState<"confirm" | "processing" | "done">("confirm");
  const finalPrice = Math.round(plan.price * (1 - discount));
  const free = plan.price === 0;

  useEffect(() => {
    if (phase !== "processing") return;
    const t = window.setTimeout(() => {
      onSuccess();
      setPhase("done");
    }, 1600);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-night-950/80 backdrop-blur-sm" onClick={phase === "processing" ? undefined : onClose} />
      <div className="modal-in relative w-full max-w-md bg-night-850 border border-line rounded-2xl p-7 sm:p-8 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]">
        {phase !== "processing" && (
          <button
            onClick={phase === "done" ? goCourses : onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-line text-fog hover:text-snow flex items-center justify-center transition-colors"
            aria-label="Закрыть"
          >
            <IconX className="w-4.5 h-4.5" />
          </button>
        )}

        {phase === "confirm" && (
          <>
            <div className="font-display text-[0.65rem] tracking-[0.28em] text-tang uppercase">
              {free ? "активация" : "оплата"}
            </div>
            <h3 className="font-display font-extrabold text-2xl mt-2">
              Тариф «{plan.name}»
            </h3>
            <div className="mt-5 flex items-end gap-2.5">
              <span className="font-display font-extrabold text-4xl text-lime">
                {finalPrice === 0 ? "0₽" : `${finalPrice.toLocaleString("ru-RU")}₽`}
              </span>
              {discount > 0 && !free && (
                <span className="text-fog-dim line-through text-xl mb-1">{plan.price}₽</span>
              )}
              <span className="text-fog-dim text-sm mb-1.5">/ {plan.days} дн.</span>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-snow/85">
              {[
                "Все 3 курса: С нуля → За руку → Первая сделка",
                "Курс открывается сразу после оплаты",
                `Доступ ${plan.days} дней`,
                "Звёзды за прохождение",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <IconCheck className="w-4 h-4 mt-0.5 text-lime shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => setPhase("processing")}
              className={`mt-7 w-full font-display font-bold text-sm uppercase tracking-wider py-4 rounded-lg transition-all active:scale-[0.98] ${
                free
                  ? "bg-lime text-night-900 hover:bg-lime-deep"
                  : "bg-tang text-night-900 hover:bg-tang-deep"
              }`}
            >
              {free ? "Активировать бесплатно" : `Оплатить ${finalPrice.toLocaleString("ru-RU")}₽`}
            </button>
            <p className="text-center text-fog-dim text-xs mt-3.5">
              Демо-оплата магазина · 16+
            </p>
          </>
        )}

        {phase === "processing" && (
          <div className="py-10 flex flex-col items-center text-center">
            <span className="w-14 h-14 rounded-full border-4 border-line border-t-lime animate-spin" />
            <div className="font-display font-bold text-lg mt-6">Обрабатываем оплату…</div>
            <p className="text-fog text-sm mt-2">Секунду — и курсы откроются</p>
          </div>
        )}

        {phase === "done" && (
          <div className="py-6 flex flex-col items-center text-center">
            <span className="w-16 h-16 rounded-full bg-lime/15 border border-lime/50 text-lime flex items-center justify-center pulse-ring">
              <IconCheck className="w-8 h-8" />
            </span>
            <div className="font-display font-extrabold text-2xl mt-6">
              {free ? "Неделя активна!" : "Оплата прошла!"}
            </div>
            <p className="text-fog text-sm mt-2 max-w-xs">
              Все 3 курса открыты. Начинай с урока «Что такое биржа и как она работает».
            </p>
            <button
              onClick={goCourses}
              className="mt-7 inline-flex items-center gap-2.5 bg-lime text-night-900 font-display font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-lg hover:bg-lime-deep transition-all"
            >
              Перейти к курсам
              <IconArrow className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
