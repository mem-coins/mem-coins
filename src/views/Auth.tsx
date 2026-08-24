import { useState, type FormEvent } from "react";
import {
  loadUsers,
  saveUsers,
  setSession,
  saveUserData,
  defaultData,
  genRefCode,
  type User,
} from "../lib/store";
import { ANNOUNCE, TG_BOT_URL, TG_BOT_NAME, STARS_REWARD } from "../lib/data";
import { Logo, IconSend, IconEye, IconEyeOff, IconStar, IconBolt, IconLock } from "../components/icons";
import { Scramble, TickerTape } from "../components/ui";

interface AuthProps {
  onAuth: (user: User) => void;
}

export default function Auth({ onAuth }: AuthProps) {
  const [mode, setMode] = useState<"reg" | "login">("reg");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [promo, setPromo] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const users = loadUsers();
    const em = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      setError("Похоже, в почте ошибка. Пример: name@mail.ru");
      return;
    }
    if (password.length < 6) {
      setError("Пароль — минимум 6 символов.");
      return;
    }

    if (mode === "reg") {
      if (name.trim().length < 2) {
        setError("Напиши имя — оно будет в личном кабинете.");
        return;
      }
      if (users.some((u) => u.email === em)) {
        setError("Такая почта уже зарегистрирована. Войди.");
        return;
      }
      const promoClean = promo.trim().toUpperCase();
      const friend = users.find((u) => u.refCode === promoClean);
      const user: User = {
        name: name.trim(),
        email: em,
        password,
        refCode: genRefCode(em),
        discount: friend ? 0.1 : 0,
        createdAt: Date.now(),
      };
      saveUsers([...users, user]);
      saveUserData(em, defaultData());
      setSession(em);
      onAuth(user);
    } else {
      const user = users.find((u) => u.email === em);
      if (!user || user.password !== password) {
        setError("Почта или пароль не подходят. Попробуй ещё раз.");
        return;
      }
      setSession(em);
      onAuth(user);
    }
  };

  const inputCls =
    "w-full bg-night-800 border border-line rounded-lg px-4 py-3 text-snow placeholder-fog-dim outline-none transition-colors focus:border-lime/70 focus:bg-night-700";

  return (
    <div className="min-h-screen flex flex-col">
      <TickerTape />

      <div className="flex-1 grid lg:grid-cols-[1.15fr_1fr]">
        {/* brand side */}
        <div className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16 border-r border-line-soft overflow-hidden">
          <div className="absolute -top-32 -left-32 w-[34rem] h-[34rem] glow-lime pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] glow-tang pointer-events-none" />

          <div className="relative flex items-center gap-3">
            <Logo className="w-11 h-11" />
            <div>
              <div className="font-display font-bold tracking-wide text-lg leading-none">
                МЕМ КОИНЫ
              </div>
              <div className="text-fog text-xs tracking-[0.3em] uppercase mt-1">магазин курсов</div>
            </div>
          </div>

          <div className="relative max-w-xl">
            <p className="font-display text-[0.7rem] tracking-[0.3em] text-tang uppercase mb-6">
              <Scramble text="// курсы по бирже · 16+" />
            </p>
            <h1 className="font-display text-4xl xl:text-5xl font-extrabold leading-[1.06]">
              За руку —<br />
              от нуля до{" "}
              <span className="marker-lime">первой сделки</span>
            </h1>
            <p className="mt-6 text-fog text-lg leading-relaxed">{ANNOUNCE}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 border border-line rounded-full px-4 py-2 text-sm text-fog">
                <IconStar className="w-4 h-4 text-star" /> {STARS_REWARD} звёзд за 3 курса
              </span>
              <span className="inline-flex items-center gap-2 border border-line rounded-full px-4 py-2 text-sm text-fog">
                <IconBolt className="w-4 h-4 text-lime" /> неделя бесплатно
              </span>
              <span className="inline-flex items-center gap-2 border border-line rounded-full px-4 py-2 text-sm text-fog">
                <IconLock className="w-4 h-4 text-tang" /> открывается после оплаты
              </span>
            </div>
          </div>

          <a
            href={TG_BOT_URL}
            target="_blank"
            rel="noreferrer"
            className="relative inline-flex items-center gap-2 text-ice hover:text-snow transition-colors text-sm w-max"
          >
            <IconSend className="w-4 h-4" />
            телеграм-бот {TG_BOT_NAME} — вопросы за минуту
          </a>
        </div>

        {/* form side */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md rise-fade">
            <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
              <Logo className="w-10 h-10" />
              <div className="font-display font-bold text-lg">МЕМ КОИНЫ</div>
            </div>

            <div className="bg-night-850 border border-line rounded-xl p-7 sm:p-8 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
              <h2 className="font-display text-2xl font-bold mb-1">
                {mode === "reg" ? "Регистрация" : "Вход"}
              </h2>
              <p className="text-fog text-sm mb-7">
                {mode === "reg"
                  ? "Шаг 1 — логин: почта и пароль. Займёт минуту."
                  : "С возвращением! Введи почту и пароль."}
              </p>

              <div className="grid grid-cols-2 gap-1 p-1 bg-night-800 border border-line rounded-lg mb-6">
                {(["reg", "login"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError(null);
                    }}
                    className={`py-2.5 rounded-md font-display text-xs tracking-wider uppercase transition-all ${
                      mode === m
                        ? "bg-lime text-night-900 font-bold"
                        : "text-fog hover:text-snow"
                    }`}
                  >
                    {m === "reg" ? "Регистрация" : "Вход"}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="space-y-4">
                {mode === "reg" && (
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-fog mb-1.5">
                      Имя
                    </label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Как тебя зовут?"
                      className={inputCls}
                      autoComplete="name"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-wider text-fog mb-1.5">
                    Почта
                  </label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@mail.ru"
                    className={inputCls}
                    autoComplete="email"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-fog mb-1.5">
                    Пароль
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Минимум 6 символов"
                      className={`${inputCls} pr-12`}
                      autoComplete={mode === "reg" ? "new-password" : "current-password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-fog-dim hover:text-snow transition-colors"
                      aria-label="Показать пароль"
                    >
                      {showPass ? <IconEyeOff className="w-5 h-5" /> : <IconEye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {mode === "reg" && (
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-fog mb-1.5">
                      Код друга <span className="text-fog-dim normal-case tracking-normal">(необязательно)</span>
                    </label>
                    <input
                      value={promo}
                      onChange={(e) => setPromo(e.target.value)}
                      placeholder="MEMS-0000 — даст скидку 10%"
                      className={inputCls}
                    />
                  </div>
                )}

                {error && (
                  <div className="text-loss text-sm bg-loss/10 border border-loss/25 rounded-lg px-4 py-2.5">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-lime text-night-900 font-display font-bold text-sm tracking-wider uppercase py-3.5 rounded-lg hover:bg-lime-deep active:scale-[0.98] transition-all pulse-ring"
                >
                  {mode === "reg" ? "Создать аккаунт" : "Войти"}
                </button>

                <p className="text-center text-fog-dim text-xs leading-relaxed">
                  Регистрируясь, подтверждаешь: тебе есть 16 лет.
                  <span className="text-fog"> 16+</span>
                </p>
              </form>
            </div>

            <p className="text-center text-fog text-sm mt-6">
              {mode === "reg" ? "Уже есть аккаунт? " : "Первый раз тут? "}
              <button
                onClick={() => {
                  setMode(mode === "reg" ? "login" : "reg");
                  setError(null);
                }}
                className="text-lime hover:text-snow font-semibold transition-colors"
              >
                {mode === "reg" ? "Войти" : "Зарегистрироваться"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
