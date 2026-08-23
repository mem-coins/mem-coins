import { useState, type ReactNode } from "react";
import { COURSES, PLANS, TG_BOT_URL, TG_BOT_NAME, STARS_REWARD } from "../lib/data";
import {
  type User,
  type UserData,
  courseProgress,
  totalProgress,
  isSubActive,
  formatDate,
  lessonKey,
} from "../lib/store";
import { Reveal, CountUp } from "../components/ui";
import {
  IconStar, IconGift, IconCopy, IconCheck, IconMedal, IconGear, IconCandles,
  IconTrend, IconLock, IconSend, IconX,
} from "../components/icons";

type Tab = "progress" | "awards" | "settings";

interface ProfileProps {
  user: User;
  data: UserData;
  toast: (msg: string) => void;
  onUpdateName: (name: string) => void;
  onToggleNotify: () => void;
  onLogout: () => void;
  onReset: () => void;
}

export default function Profile({ user, data, toast, onUpdateName, onToggleNotify, onLogout, onReset }: ProfileProps) {
  const [tab, setTab] = useState<Tab>("progress");
  const [nameDraft, setNameDraft] = useState(user.name);
  const [confirmReset, setConfirmReset] = useState(false);
  const unlocked = isSubActive(data.sub);
  const total = totalProgress(data.lessonsDone);
  const subPlan = data.sub ? PLANS.find((p) => p.id === data.sub!.planId) : null;

  const copyRef = () => {
    navigator.clipboard?.writeText(user.refCode).then(
      () => toast("Код скопирован — отправь другу, получишь бонус 10%!"),
      () => toast("Твой код: " + user.refCode)
    );
  };

  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    { id: "progress", label: "Прогресс", icon: <IconTrend className="w-4 h-4" /> },
    { id: "awards", label: "Награды", icon: <IconMedal className="w-4 h-4" /> },
    { id: "settings", label: "Настройки", icon: <IconGear className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
      {/* header: имя наверху */}
      <Reveal>
        <div className="relative overflow-hidden bg-night-800 border border-line rounded-2xl p-7 sm:p-9">
          <div className="absolute -top-24 -right-24 w-72 h-72 glow-lime pointer-events-none" />
          <div className="relative flex flex-wrap items-center gap-6">
            <span className="w-20 h-20 rounded-2xl bg-gradient-to-br from-lime/25 to-tang/20 border border-lime/40 flex items-center justify-center font-display font-extrabold text-4xl text-lime">
              {user.name[0]?.toUpperCase() ?? "?"}
            </span>
            <div className="min-w-0">
              <div className="text-fog text-xs uppercase tracking-[0.25em]">личный кабинет</div>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1 break-words">{user.name}</h1>
              <div className="text-fog text-sm mt-1">{user.email} · с нами с {formatDate(user.createdAt)}</div>
            </div>

            <div className="sm:ml-auto flex flex-col items-start sm:items-end gap-2.5">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-display text-xs uppercase tracking-wider ${
                  unlocked ? "border-lime/50 text-lime bg-lime/5" : "border-line text-fog"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${unlocked ? "bg-lime blink-dot" : "bg-fog-dim"}`} />
                {unlocked && subPlan && data.sub
                  ? `тариф «${subPlan.name}» до ${formatDate(data.sub.expiresAt)}`
                  : "тариф не активен"}
              </span>
              <button
                onClick={copyRef}
                className="group inline-flex items-center gap-2 text-sm text-star hover:text-snow transition-colors"
              >
                <IconGift className="w-4 h-4" />
                код друга: <span className="font-display tracking-widest">{user.refCode}</span>
                <IconCopy className="w-4 h-4 text-fog-dim group-hover:text-star transition-colors" />
              </button>
              {user.discount > 0 && (
                <span className="text-xs text-star">скидка 10% по коду друга — активна</span>
              )}
            </div>
          </div>
        </div>
      </Reveal>

      {/* tabs: прогресс · награды · настройки */}
      <Reveal delay={100}>
        <div className="mt-8 flex gap-2 border-b border-line-soft overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative inline-flex items-center gap-2 px-5 py-3.5 font-display text-xs uppercase tracking-wider whitespace-nowrap transition-colors ${
                tab === t.id ? "text-lime" : "text-fog hover:text-snow"
              }`}
            >
              {t.icon}
              {t.label}
              {tab === t.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-lime" />}
            </button>
          ))}
        </div>
      </Reveal>

      {/* ---------- ПРОГРЕСС ---------- */}
      {tab === "progress" && (
        <div className="mt-8 space-y-5">
          <Reveal>
            <div className="grid sm:grid-cols-[auto_1fr] gap-6 items-center bg-night-800 border border-line rounded-xl p-6 sm:p-7">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-night-600)" strokeWidth="9" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke="var(--color-lime)" strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${(total / 100) * 264} 264`}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display font-extrabold text-2xl">{total}%</span>
                  <span className="text-fog-dim text-[0.6rem] uppercase tracking-wider">пути</span>
                </div>
              </div>
              <div>
                <div className="font-display font-bold text-xl">От нуля до первой сделки</div>
                <p className="text-fog text-sm mt-1.5 max-w-lg">
                  {total === 0 && "Ты в самом начале — включи первый урок курса 01."}
                  {total > 0 && total < 100 && "Продолжай в том же духе: каждый урок ближе к первой сделке."}
                  {total === 100 && "Путь пройден! Звёзды уже в наградах."}
                  {!unlocked && " Чтобы отмечать уроки, активируй тариф — курс открывается после оплаты."}
                </p>
              </div>
            </div>
          </Reveal>

          {COURSES.map((c, i) => {
            const prog = courseProgress(c.id, data.lessonsDone);
            const acc = c.accent === "lime" ? "bg-lime" : c.accent === "tang" ? "bg-tang" : "bg-ice";
            const accText = c.accent === "lime" ? "text-lime" : c.accent === "tang" ? "text-tang" : "text-ice";
            return (
              <Reveal key={c.id} delay={i * 70}>
                <div className="bg-night-800 border border-line rounded-xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                    <div className="flex items-center gap-3">
                      <span className={`font-display font-extrabold text-xl ${accText}`}>{c.num}</span>
                      <span className="font-display font-bold">{c.title}</span>
                      <span className="text-fog-dim text-xs">{c.tagline}</span>
                    </div>
                    <span className={`font-display text-sm font-bold ${accText}`}>{prog}%</span>
                  </div>
                  <div className="h-2 bg-night-600 rounded-full overflow-hidden">
                    <div className={`h-full ${acc} rounded-full transition-all duration-700`} style={{ width: `${prog}%` }} />
                  </div>
                  <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-2">
                    {c.lessons.map((l) => {
                      const done = !!data.lessonsDone[lessonKey(c.id, l.id)];
                      return (
                        <div key={l.id} className="flex items-center gap-2.5 text-sm">
                          <span className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 ${done ? `${acc} border-transparent text-night-900` : "border-fog-dim"}`}>
                            {done && <IconCheck className="w-3 h-3" />}
                          </span>
                          <span className={done ? "text-fog line-through" : "text-snow/85"}>{l.title}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      )}

      {/* ---------- НАГРАДЫ ---------- */}
      {tab === "awards" && (
        <div className="mt-8 grid sm:grid-cols-2 gap-5">
          <Reveal>
            <div className={`relative overflow-hidden h-full rounded-2xl border p-7 ${data.starsAwarded ? "border-star/60 bg-star/[0.07]" : "border-line bg-night-800"}`}>
              {data.starsAwarded && <div className="absolute -top-16 -right-16 w-48 h-48 glow-lime pointer-events-none" />}
              <div className="flex items-start justify-between">
                <span className={`coin-spin w-16 h-16 rounded-full flex items-center justify-center ${data.starsAwarded ? "bg-star text-night-900" : "bg-night-600 text-fog-dim border border-line"}`}>
                  <IconStar className="w-7 h-7" />
                </span>
                {data.starsAwarded ? (
                  <span className="font-display text-[0.62rem] uppercase tracking-widest bg-star text-night-900 rounded-full px-3 py-1.5 font-bold">
                    получена
                  </span>
                ) : (
                  <IconLock className="w-5 h-5 text-fog-dim" />
                )}
              </div>
              <div className="font-display font-bold text-xl mt-5">
                <CountUp to={STARS_REWARD} className="text-star" /> звёзд
              </div>
              <p className="text-fog text-sm mt-2 leading-relaxed">
                За прохождение всех 3 курсов. Одноразово и навсегда — личная валюта магазина.
              </p>
              {!data.starsAwarded && (
                <div className="mt-4 text-xs text-fog-dim">
                  Прогресс: {total}% — осталось совсем немного.
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="h-full rounded-2xl border border-line bg-night-800 p-7">
              <span className="w-16 h-16 rounded-full bg-tang/12 border border-tang/40 text-tang flex items-center justify-center">
                <IconGift className="w-7 h-7" />
              </span>
              <div className="font-display font-bold text-xl mt-5">Бонус за друга — 10%</div>
              <p className="text-fog text-sm mt-2 leading-relaxed">
                Пригласи друга — он введёт код <span className="font-display text-star">{user.refCode}</span> при
                регистрации и получит скидку 10% на тарифы.
              </p>
              <button
                onClick={copyRef}
                className="mt-4 inline-flex items-center gap-2 border border-tang/50 text-tang hover:bg-tang/10 rounded-lg px-4 py-2.5 font-display text-xs uppercase tracking-wider transition-all"
              >
                <IconCopy className="w-4 h-4" /> скопировать код
              </button>
            </div>
          </Reveal>

          <Reveal delay={140} className="sm:col-span-2">
            <div className="flex flex-wrap items-center gap-4 border border-dashed border-line rounded-xl px-6 py-5 text-sm text-fog">
              <IconMedal className="w-5 h-5 text-fog-dim" />
              Новые награды появляются по мере роста магазина — звёзды уже ждут на курсе.
              <a href={TG_BOT_URL} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-2 text-ice hover:text-snow transition-colors">
                <IconSend className="w-4 h-4" /> {TG_BOT_NAME}
              </a>
            </div>
          </Reveal>
        </div>
      )}

      {/* ---------- НАСТРОЙКИ ---------- */}
      {tab === "settings" && (
        <div className="mt-8 space-y-5 max-w-2xl">
          <Reveal>
            <div className="bg-night-800 border border-line rounded-xl p-6 sm:p-7">
              <div className="font-display font-bold flex items-center gap-2.5">
                <IconGear className="w-5 h-5 text-lime" /> Настройки
              </div>

              <div className="mt-6">
                <label className="block text-xs uppercase tracking-wider text-fog mb-1.5">Имя в кабинете</label>
                <div className="flex gap-3">
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="flex-1 bg-night-850 border border-line rounded-lg px-4 py-3 outline-none focus:border-lime/70 transition-colors"
                  />
                  <button
                    onClick={() => {
                      if (nameDraft.trim().length >= 2) {
                        onUpdateName(nameDraft.trim());
                        toast("Имя обновлено!");
                      } else {
                        toast("Имя слишком короткое");
                      }
                    }}
                    disabled={nameDraft.trim() === user.name}
                    className="bg-lime text-night-900 font-display font-bold text-xs uppercase tracking-wider px-5 rounded-lg hover:bg-lime-deep transition-all disabled:opacity-40 disabled:pointer-events-none"
                  >
                    Сохранить
                  </button>
                </div>
              </div>

              <button
                onClick={onToggleNotify}
                className="mt-6 w-full flex items-center justify-between border border-line rounded-lg px-5 py-4 hover:border-fog/40 transition-colors"
              >
                <span className="text-left">
                  <span className="block font-medium text-sm">Уведомления о новых курсах</span>
                  <span className="text-fog-dim text-xs">Сообщим в кабинете, когда выйдет что-то новое</span>
                </span>
                <span className={`relative w-12 h-6.5 rounded-full transition-colors ${data.notify ? "bg-lime" : "bg-night-600"}`}>
                  <span className={`absolute top-0.5 w-5.5 h-5.5 rounded-full bg-night-900 transition-all ${data.notify ? "left-6" : "left-0.5"}`} style={{ border: "2px solid var(--color-night-900)", background: data.notify ? "var(--color-night-900)" : "var(--color-fog)" }} />
                </span>
              </button>

              <div className="mt-6 flex items-center gap-3 text-sm text-fog">
                <IconCandles className="w-5 h-5 text-fog-dim" />
                Почта для входа: <span className="text-snow">{user.email}</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="border border-loss/30 rounded-xl p-6 sm:p-7">
              <div className="font-display font-bold text-loss flex items-center gap-2.5">
                <IconX className="w-5 h-5" /> Опасная зона
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="border border-loss/40 text-loss rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider hover:bg-loss/10 transition-colors"
                  >
                    Сбросить прогресс
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        onReset();
                        setConfirmReset(false);
                        toast("Прогресс сброшен. Начинаем заново!");
                      }}
                      className="bg-loss text-night-900 rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider font-bold hover:opacity-85 transition-opacity"
                    >
                      Точно сбросить?
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="border border-line rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider hover:border-fog/50 transition-colors"
                    >
                      Отмена
                    </button>
                  </>
                )}
                <button
                  onClick={onLogout}
                  className="border border-line text-fog hover:text-snow hover:border-fog/50 rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider transition-colors sm:ml-auto"
                >
                  Выйти из аккаунта
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      )}
    </div>
  );
}
