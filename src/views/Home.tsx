import { COURSES, PLANS, REVIEWS, AUDIENCE, PLUSES, ANNOUNCE, TG_BOT_URL, TG_BOT_NAME, STARS_REWARD, type Plan, type Accent } from "../lib/data";
import { type User, type UserData, courseProgress, formatDate, isSubActive, formatPrice } from "../lib/store";
import { Reveal, SectionHead, CountUp, Scramble } from "../components/ui";
import {
  IconStar, IconSend, IconLock, IconCheck, IconBolt, IconArrow,
  IconCandles, IconPlay, IconGift, IconCopy, IconTrend, IconShield,
} from "../components/icons";

const ACCENT_TEXT: Record<Accent, string> = {
  lime: "text-lime",
  tang: "text-tang",
  ice: "text-ice",
};
const ACCENT_BG: Record<Accent, string> = {
  lime: "bg-lime",
  tang: "bg-tang",
  ice: "bg-ice",
};
const ACCENT_BORDER: Record<Accent, string> = {
  lime: "border-lime/40",
  tang: "border-tang/40",
  ice: "border-ice/40",
};
const ACCENT_HOVER: Record<Accent, string> = {
  lime: "hover:border-lime/50",
  tang: "hover:border-tang/50",
  ice: "hover:border-ice/50",
};

interface HomeProps {
  user: User;
  data: UserData;
  go: (v: "courses" | "profile" | "help") => void;
  onBuy: (plan: Plan) => void;
  toast: (msg: string) => void;
}

export default function Home({ user, data, go, onBuy, toast }: HomeProps) {
  const unlocked = isSubActive(data.sub);
  const subPlan = data.sub ? PLANS.find((p) => p.id === data.sub!.planId) : null;

  const copyRef = () => {
    navigator.clipboard?.writeText(user.refCode).then(
      () => toast("Код " + user.refCode + " скопирован — отправь другу!"),
      () => toast("Твой код: " + user.refCode)
    );
  };

  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[42rem] h-[42rem] glow-lime pointer-events-none" />
        <div className="absolute top-40 -left-52 w-[36rem] h-[36rem] glow-tang pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28 grid lg:grid-cols-[1.2fr_1fr] gap-14 lg:gap-8 items-center">
          <div>
            <p className="font-display text-[0.7rem] tracking-[0.32em] text-tang uppercase mb-6">
              <Scramble text={`магазин мем коины · ${user.name}, salut`} />
            </p>
            <h1 className="font-display font-extrabold text-[2.1rem] sm:text-5xl xl:text-[3.6rem] leading-[1.04] tracking-tight">
              Зарабатывай на бирже{" "}
              <span className="marker-lime">с 500р</span>
              <br />
              <span className="text-fog">а не теряй на страхе</span>
            </h1>
            <p className="mt-7 text-fog text-lg sm:text-xl leading-relaxed max-w-xl">
              {ANNOUNCE}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={TG_BOT_URL}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 bg-lime text-night-900 font-display font-bold text-sm tracking-wide uppercase px-7 py-4 rounded-lg hover:bg-lime-deep active:scale-[0.97] transition-all shadow-pop"
              >
                <IconSend className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                Жми — начинай сегодня
              </a>
              <button
                onClick={() => onBuy(PLANS[0])}
                className="inline-flex items-center gap-2 border border-line hover:border-lime/60 text-snow font-display text-sm uppercase tracking-wide px-6 py-4 rounded-lg transition-all hover:-translate-y-0.5"
              >
                <IconBolt className="w-4 h-4 text-lime" />
                Неделя бесплатно
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-fog">
              <span className="flex items-center gap-2">
                <IconStar className="w-4 h-4 text-star" /> {STARS_REWARD} звёзд за 3 курса
              </span>
              <span className="flex items-center gap-2">
                <IconGift className="w-4 h-4 text-tang" /> бонус 10% за друга
              </span>
              <span className="flex items-center gap-2">
                <IconShield className="w-4 h-4 text-ice" /> 16+
              </span>
            </div>
          </div>

          {/* scattered course cards */}
          <div className="relative h-[26rem] sm:h-[29rem] hidden sm:block">
            {COURSES.map((c, i) => {
              const tilt = i === 0 ? "-rotate-6" : i === 1 ? "rotate-3" : "-rotate-2";
              const pos =
                i === 0
                  ? "left-0 top-4 z-10"
                  : i === 1
                  ? "right-0 top-28 z-20"
                  : "left-10 bottom-0 z-30";
              return (
                <div
                  key={c.id}
                  style={{ animationDelay: `${i * 0.9}s` }}
                  className={`absolute ${pos} w-64 float-y`}
                >
                  <div className={`card-tilt ${tilt} bg-night-800 border ${ACCENT_BORDER[c.accent]} rounded-xl p-5 cursor-pointer`} onClick={() => go("courses")}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`font-display font-extrabold text-2xl ${ACCENT_TEXT[c.accent]}`}>{c.num}</span>
                      <span className="text-fog-dim text-xs flex items-center gap-1">
                        <IconPlay className="w-3.5 h-3.5" /> {c.lessons.length} урока
                      </span>
                    </div>
                    <div className="font-display font-bold text-lg leading-tight">{c.title}</div>
                    <div className="text-fog text-sm mt-1">{c.tagline}</div>
                    <div className={`mt-4 h-1 rounded-full ${ACCENT_BG[c.accent]} opacity-70`} style={{ width: `${34 + i * 30}%` }} />
                  </div>
                </div>
              );
            })}

            <div className="absolute -right-2 bottom-16 z-40 float-y" style={{ animationDelay: "1.2s" }}>
              <div className="coin-spin bg-star text-night-900 rounded-full w-20 h-20 flex items-center justify-center shadow-[0_12px_40px_-8px_rgba(255,210,74,0.5)]">
                <IconStar className="w-9 h-9" />
              </div>
            </div>

            <div className="absolute left-2 top-44 z-40 bg-night-900/90 border border-line rounded-full px-4 py-2 text-xs text-fog flex items-center gap-2 backdrop-blur-sm">
              <IconLock className="w-3.5 h-3.5 text-tang" /> открывается после оплаты
            </div>
          </div>
        </div>
      </section>

      {/* ============ ПРОБЛЕМА ============ */}
      <section className="relative border-y border-line-soft bg-night-850/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHead
              kicker="проблема"
              title={
                <>
                  Люди <span className="text-outline font-extrabold">не могут</span> войти в биржу.{" "}
                  <span className="text-tang">Или боятся.</span>
                </>
              }
            />
            <Reveal delay={120}>
              <div className="mt-8 space-y-4 max-w-lg">
                {[
                  ["«Это страшно»", "Кажется, что деньги сгорят в первый же день"],
                  ["«Это непонятно»", "Графики, свечи, термины — голова кругом"],
                  ["«Надо зубрить теорию»", "Скука на 40 часов лекций до первой сделки"],
                ].map(([t, d]) => (
                  <div key={t} className="flex items-start gap-4 group">
                    <span className="mt-1 w-6 h-6 rounded-full border border-loss/40 text-loss flex items-center justify-center text-sm font-bold shrink-0 group-hover:bg-loss/15 transition-colors">
                      ✕
                    </span>
                    <div>
                      <div className="font-display font-semibold line-through decoration-loss/60 decoration-2">
                        {t}
                      </div>
                      <div className="text-fog text-sm mt-0.5">{d}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={150}>
            <div className="relative bg-night-800 border border-line rounded-xl p-8 overflow-hidden">
              <div className="absolute -top-16 -right-16 w-56 h-56 glow-lime pointer-events-none" />
              <div className="font-display text-[0.68rem] tracking-[0.28em] text-lime uppercase mb-4">
                как это решаем мы
              </div>
              <p className="font-display text-2xl font-bold leading-snug">
                3 курса ведут <span className="marker-lime">за руку</span> от нуля до первой сделки
              </p>
              <div className="mt-7 space-y-3.5">
                {[
                  "Старт с бюджетом 500₽ — не страшно потерять",
                  "Теории ровно столько, сколько нужно для сделки",
                  "Формат YouTube + Telegram + короткие видео",
                ].map((s, i) => (
                  <div key={s} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-lime/15 border border-lime/40 text-lime flex items-center justify-center shrink-0">
                      <IconCheck className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-snow/90">{s}</span>
                    {i === 0 && <span className="ml-auto text-xs text-fog-dim">с нуля</span>}
                  </div>
                ))}
              </div>

              <svg viewBox="0 0 560 120" className="mt-8 w-full h-24" preserveAspectRatio="none" aria-hidden>
                <polyline
                  points="0,100 60,86 110,92 170,64 230,74 290,44 350,58 410,30 470,40 520,14 560,20"
                  fill="none"
                  stroke="var(--color-lime)"
                  strokeWidth="2.5"
                  className="chart-draw"
                />
                <circle cx="560" cy="20" r="5" fill="var(--color-lime)" className="blink-dot" />
              </svg>
              <div className="flex items-center justify-between text-xs text-fog-dim mt-2">
                <span>первый день</span>
                <span className="text-lime flex items-center gap-1.5">
                  <IconTrend className="w-4 h-4" /> первая сделка
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ ПЛЮСЫ ============ */}
      <section className="border-b border-line-soft overflow-hidden">
        <div className="marquee-track marquee-slow flex w-max py-5">
          {[0, 1].map((k) => (
            <div key={k} className="flex items-center" aria-hidden={k === 1}>
              {PLUSES.map((p) => (
                <span key={`${k}-${p.title}`} className="flex items-center gap-3 px-8 font-display text-sm uppercase tracking-wider whitespace-nowrap">
                  <IconStar className="w-4 h-4 text-star" />
                  <span className="text-snow">{p.title}</span>
                  <span className="text-lime">{p.note}</span>
                  <span className="text-fog-dim px-2">/</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ============ ТОВАРЫ / КУРСЫ ============ */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead
            kicker="товары"
            title={<>Курсы по бирже</>}
            desc="Три курса — один путь: от «что такое биржа» до твоей первой сделки."
          />
          <Reveal delay={100}>
            <button
              onClick={() => go("courses")}
              className="group inline-flex items-center gap-2 border border-line hover:border-lime/60 rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider transition-all hover:-translate-y-0.5"
            >
              Открыть курсы
              <IconArrow className="w-4 h-4 text-lime transition-transform group-hover:translate-x-1" />
            </button>
          </Reveal>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-5">
          {COURSES.map((c, i) => {
            const prog = courseProgress(c.id, data.lessonsDone);
            return (
              <Reveal key={c.id} delay={i * 110}>
                <button
                  onClick={() => go("courses")}
                  className={`card-tilt w-full text-left bg-night-800 border border-line ${ACCENT_HOVER[c.accent]} rounded-xl p-7 flex flex-col h-full`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`font-display font-extrabold text-5xl ${ACCENT_TEXT[c.accent]}`}>{c.num}</span>
                    {!unlocked ? (
                      <span className="text-fog-dim"><IconLock className="w-5 h-5" /></span>
                    ) : (
                      <span className={`text-[0.65rem] font-display uppercase tracking-wider ${ACCENT_TEXT[c.accent]} border ${ACCENT_BORDER[c.accent]} rounded-full px-3 py-1`}>
                        открыт
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-2xl mt-4">{c.title}</h3>
                  <div className={`text-sm ${ACCENT_TEXT[c.accent]} mb-3`}>{c.tagline}</div>
                  <p className="text-fog text-sm leading-relaxed flex-1">{c.desc}</p>

                  <div className="mt-6 space-y-2">
                    {c.lessons.slice(0, 3).map((l) => (
                      <div key={l.id} className="flex items-center gap-2.5 text-sm text-snow/80">
                        <IconPlay className={`w-3.5 h-3.5 ${ACCENT_TEXT[c.accent]}`} />
                        {l.title}
                      </div>
                    ))}
                    <div className="text-fog-dim text-xs pl-6">+ ещё {c.lessons.length - 3} урока…</div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between text-xs text-fog mb-2">
                      <span>прогресс</span>
                      <span className={ACCENT_TEXT[c.accent]}>{prog}%</span>
                    </div>
                    <div className="h-1.5 bg-night-600 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${ACCENT_BG[c.accent]} rounded-full transition-all duration-700`}
                        style={{ width: `${prog}%` }}
                      />
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ============ ЦЕНЫ ============ */}
      <section className="relative border-y border-line-soft bg-night-850/60 overflow-hidden">
        <div className="absolute top-0 right-0 w-[30rem] h-[30rem] glow-ice pointer-events-none" />
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              kicker="низкие цены"
              title={<>Один тариф — и все 3 курса твои</>}
              desc="Неделя — бесплатно. Дальше — по желанию. Курс открывается сразу после оплаты."
            />
            <Reveal delay={120}>
              <div className="inline-flex items-center gap-2 border border-ice/40 bg-ice/5 text-ice rounded-full px-5 py-2.5 font-display text-xs uppercase tracking-wider">
                <IconShield className="w-4 h-4" /> 16+
              </div>
            </Reveal>
          </div>

          {/* free week banner */}
          <Reveal className="mt-12">
            <div className="group flex flex-wrap items-center justify-between gap-5 bg-night-800 border border-lime/35 hover:border-lime/70 rounded-xl px-7 py-6 transition-colors">
              <div className="flex items-center gap-5">
                <span className="w-14 h-14 rounded-xl bg-lime/12 border border-lime/40 text-lime flex items-center justify-center">
                  <IconBolt className="w-7 h-7" />
                </span>
                <div>
                  <div className="font-display font-bold text-xl">НЕДЕЛЯ БЕСПЛАТНО</div>
                  <div className="text-fog text-sm">Полный доступ ко всем курсам на 7 дней. Без карты.</div>
                </div>
              </div>
              <button
                onClick={() => onBuy(PLANS[0])}
                className="bg-lime text-night-900 font-display font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-lg hover:bg-lime-deep active:scale-[0.97] transition-all"
              >
                Активировать за 0₽
              </button>
            </div>
          </Reveal>

          <div className="mt-5 grid md:grid-cols-3 gap-5">
            {PLANS.slice(1).map((p, i) => {
              const finalPrice = Math.round(p.price * (1 - user.discount));
              const perMonth = Math.round(p.price / (p.days / 30));
              return (
                <Reveal key={p.id} delay={i * 100}>
                  <div
                    className={`relative card-tilt h-full flex flex-col rounded-xl p-7 border ${
                      p.popular
                        ? "bg-night-800 border-tang/60 shadow-[0_24px_70px_-28px_rgba(255,122,69,0.45)] md:-translate-y-3"
                        : "bg-night-800 border-line hover:border-fog/40"
                    }`}
                  >
                    {p.tag && (
                      <span
                        className={`absolute -top-3.5 left-7 font-display text-[0.62rem] uppercase tracking-[0.18em] px-3.5 py-1.5 rounded-full ${
                          p.popular ? "bg-tang text-night-900 font-bold" : "bg-night-600 text-snow"
                        }`}
                      >
                        {p.tag}
                      </span>
                    )}
                    <div className="font-display text-lg font-bold">{p.name}</div>
                    <div className="text-fog text-sm mt-1 min-h-10">{p.desc}</div>

                    <div className="mt-6 flex items-end gap-2">
                      <span className={`font-display font-extrabold text-4xl ${p.popular ? "text-tang" : "text-snow"}`}>
                        {formatPrice(p.price, user.discount)}
                      </span>
                      {user.discount > 0 && (
                        <span className="text-fog-dim line-through text-lg mb-1">{p.price}₽</span>
                      )}
                    </div>
                    <div className="text-fog-dim text-xs mt-1">≈ {perMonth}₽/мес</div>

                    <ul className="mt-6 space-y-2.5 text-sm text-snow/85 flex-1">
                      {[
                        "Все 3 курса: С нуля → За руку → Первая сделка",
                        "Открывается сразу после оплаты",
                        "Звёзды за прохождение",
                        p.days >= 182 ? "Поддержка в тг-боте" : "Бот @MemsCoin_bot",
                      ].map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <IconCheck className={`w-4 h-4 mt-0.5 ${p.popular ? "text-tang" : "text-lime"}`} />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => onBuy(p)}
                      className={`mt-7 w-full font-display font-bold text-xs uppercase tracking-wider py-3.5 rounded-lg transition-all active:scale-[0.98] ${
                        p.popular
                          ? "bg-tang text-night-900 hover:bg-tang-deep"
                          : "border border-line hover:border-lime/60 hover:text-lime"
                      }`}
                    >
                      {user.discount > 0
                        ? `Оплатить ${finalPrice}₽`
                        : `Оплатить ${p.price}₽`}
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {user.discount > 0 && (
            <Reveal className="mt-6">
              <p className="text-star text-sm flex items-center gap-2">
                <IconGift className="w-4 h-4" /> У тебя скидка 10% по коду друга — уже применена к ценам.
              </p>
            </Reveal>
          )}

          {/* referral */}
          <Reveal className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-star/35 bg-star/[0.06] px-7 py-6">
              <div className="flex items-center gap-5">
                <span className="w-14 h-14 rounded-xl bg-star/12 border border-star/40 text-star flex items-center justify-center">
                  <IconGift className="w-7 h-7" />
                </span>
                <div>
                  <div className="font-display font-bold text-lg">ПРИГЛАСИТЬ ДРУГА — БОНУС 10%</div>
                  <div className="text-fog text-sm">
                    Друг вводит твой код при регистрации и получает скидку 10% на тарифы.
                  </div>
                </div>
              </div>
              <button
                onClick={copyRef}
                className="group inline-flex items-center gap-3 border border-star/50 hover:bg-star/10 rounded-lg px-5 py-3 font-display text-sm tracking-widest transition-all"
              >
                <span className="text-star">{user.refCode}</span>
                <IconCopy className="w-4 h-4 text-fog group-hover:text-star transition-colors" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ ЛИЧНАЯ ВАЛЮТА ============ */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1fr_1.3fr] gap-12 items-center">
        <Reveal>
          <div className="relative flex justify-center">
            <div className="absolute inset-0 m-auto w-72 h-72 glow-lime rounded-full blur-2xl" />
            <div className="relative coin-spin w-52 h-52 rounded-full bg-star text-night-900 flex flex-col items-center justify-center shadow-[0_20px_80px_-16px_rgba(255,210,74,0.55)]">
              <IconStar className="w-16 h-16" />
              <span className="font-display font-extrabold text-xl -mt-1">ЗВЁЗДЫ</span>
            </div>
            <div className="absolute -bottom-3 right-8 bg-night-800 border border-line rounded-full px-4 py-2 text-xs text-fog">
              личная валюта магазина
            </div>
          </div>
        </Reveal>

        <div>
          <SectionHead
            kicker="личная валюта"
            title={
              <>
                Прошёл 3 курса — забрал{" "}
                <span className="text-star"><CountUp to={STARS_REWARD} /></span> звёзд
              </>
            }
            desc="Награда за весь путь: от нуля до первой сделки. Начисляется один раз и остаётся навсегда."
          />
          <Reveal delay={120}>
            <div className="mt-8 grid sm:grid-cols-3 gap-4 max-w-xl">
              {[
                ["1000", "звёзд на счёт"],
                ["1 раз", "одноразово"],
                ["∞", "навсегда"],
              ].map(([v, l]) => (
                <div key={l} className="bg-night-800 border border-line rounded-xl px-5 py-4 text-center hover:border-star/50 transition-colors">
                  <div className="font-display font-extrabold text-2xl text-star">{v}</div>
                  <div className="text-fog text-xs mt-1 uppercase tracking-wider">{l}</div>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="mt-6 flex items-center gap-3 text-sm text-fog">
              {data.starsAwarded ? (
                <>
                  <span className="w-6 h-6 rounded-full bg-star/15 text-star flex items-center justify-center"><IconCheck className="w-4 h-4" /></span>
                  Награда у тебя — смотри в <button onClick={() => go("profile")} className="text-star hover:underline">личном кабинете</button>
                </>
              ) : (
                <>
                  <IconCandles className="w-5 h-5 text-fog" />
                  Прогресс виден в <button onClick={() => go("profile")} className="text-lime hover:underline">личном кабинете</button>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ АУДИТОРИЯ ============ */}
      <section className="border-y border-line-soft bg-night-850/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-[1fr_1.25fr] gap-12">
          <div>
            <SectionHead
              kicker="для кого"
              title={<>Сделано под тебя, если…</>}
            />
            <Reveal delay={130}>
              <div className="mt-8 p-6 border border-line rounded-xl bg-night-800 max-w-sm">
                <div className="flex items-center gap-3 text-fog text-sm">
                  <IconCandles className="w-5 h-5 text-ice" />
                  Интересы: YouTube · Telegram · короткие видео
                </div>
                <div className="mt-4 flex items-center gap-3 text-fog text-sm">
                  <IconShield className="w-5 h-5 text-ice" />
                  Магазин и курсы — строго 16+
                </div>
              </div>
            </Reveal>
          </div>

          <div className="space-y-3">
            {AUDIENCE.map((a, i) => (
              <Reveal key={a.title} delay={i * 80}>
                <div className="group flex items-center gap-5 bg-night-800 border border-line hover:border-lime/50 rounded-xl px-6 py-5 transition-all hover:translate-x-1.5" style={{ marginLeft: `${(i % 3) * 14}px` }}>
                  <span className="w-9 h-9 rounded-lg bg-lime/10 border border-lime/35 text-lime flex items-center justify-center shrink-0 group-hover:bg-lime group-hover:text-night-900 transition-colors">
                    <IconCheck className="w-4.5 h-4.5" />
                  </span>
                  <div>
                    <div className="font-display font-semibold text-[0.95rem]">{a.title}</div>
                    <div className="text-fog text-sm">{a.note}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ КАК РАБОТАЕТ МАГАЗИН ============ */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <SectionHead
          kicker="как работает магазин"
          title={<>Три шага — и ты в деле</>}
          desc="Всё как в личном кабинете: просто, по шагам, без сюрпризов."
        />

        <div className="mt-14 grid md:grid-cols-3 gap-10 relative">
          <div className="hidden md:block absolute top-8 left-[16%] right-[16%] border-t border-dashed border-line" />
          {[
            {
              n: "ШАГ 1",
              t: "Регистрация",
              d: "Логин — почта и пароль, плюс имя. Минута — и аккаунт готов.",
              icon: <IconBolt className="w-6 h-6" />,
              c: "text-lime border-lime/40 bg-lime/10",
            },
            {
              n: "ШАГ 2",
              t: "Главная страница",
              d: "Цены, курсы, отзывы и ссылка на тг-бота. Выбираешь тариф — курс открывается после оплаты.",
              icon: <IconCandles className="w-6 h-6" />,
              c: "text-tang border-tang/40 bg-tang/10",
            },
            {
              n: "ШАГ 3",
              t: "Личный кабинет",
              d: "Твоё имя наверху, дальше — прогресс, награды и настройки.",
              icon: <IconStar className="w-6 h-6" />,
              c: "text-star border-star/40 bg-star/10",
            },
          ].map((s, i) => (
            <Reveal key={s.n} delay={i * 130}>
              <div className="relative">
                <div className={`relative z-10 w-16 h-16 rounded-xl border flex items-center justify-center ${s.c}`}>
                  {s.icon}
                </div>
                <div className="font-display text-[0.65rem] tracking-[0.25em] text-fog-dim mt-6">{s.n}</div>
                <div className="font-display font-bold text-xl mt-1">{s.t}</div>
                <p className="text-fog text-sm leading-relaxed mt-2.5 max-w-xs">{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {subPlan && data.sub && (
          <Reveal className="mt-12">
            <div className="inline-flex items-center gap-3 border border-lime/40 bg-lime/5 rounded-full px-6 py-3 text-sm">
              <IconCheck className="w-4 h-4 text-lime" />
              Твой тариф «{subPlan.name}» активен до {formatDate(data.sub.expiresAt)} — курсы открыты.
            </div>
          </Reveal>
        )}
      </section>

      {/* ============ ОТЗЫВЫ ============ */}
      <section className="border-t border-line-soft bg-night-850/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <SectionHead
            kicker="отзывы"
            title={<>Что пишут в личку</>}
            desc="Реальные сообщения тех, кто уже прошёл путь от нуля до первой сделки."
          />

          <div className="mt-12 columns-1 sm:columns-2 lg:columns-3 gap-5 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={(i % 3) * 90}>
                <div className="bg-night-800 border border-line rounded-xl p-5 hover:border-ice/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-gradient-to-br from-night-600 to-night-700 border border-line flex items-center justify-center font-display font-bold text-sm text-ice">
                      {r.name[0]}
                    </span>
                    <div>
                      <div className="font-semibold text-sm">{r.name}</div>
                      <div className="text-fog-dim text-xs">{r.meta}</div>
                    </div>
                    <IconSend className="w-4 h-4 text-ice/60 ml-auto" />
                  </div>
                  <p className="mt-4 text-snow/90 text-sm leading-relaxed">{r.text}</p>
                  <div className="mt-3 flex items-center justify-end gap-1.5 text-fog-dim text-xs">
                    {r.time}
                    <svg viewBox="0 0 16 10" className="w-4 h-2.5 text-ice" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 5.5l3 3L9.5 2" />
                      <path d="M7 6.5l1.5 1.5L14 2.5" />
                    </svg>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ФИНАЛЬНЫЙ CTA ============ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 m-auto w-[46rem] h-[30rem] glow-lime pointer-events-none" />
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-24 lg:py-32 text-center relative">
          <Reveal>
            <p className="font-display text-[0.7rem] tracking-[0.3em] text-tang uppercase mb-6">
              реклама может врать — цены нет
            </p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.08]">
              Начинай <span className="marker-lime">уже сегодня</span>
            </h2>
            <p className="mt-6 text-fog text-lg leading-relaxed max-w-2xl mx-auto">
              Хочешь начать зарабатывать на бирже с 500р, но боишься потерять деньги?
              Неделя — бесплатно. Месяц — 119₽. Жми кнопку.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <a
                href={TG_BOT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 bg-lime text-night-900 font-display font-bold text-sm uppercase tracking-wide px-8 py-4 rounded-lg hover:bg-lime-deep active:scale-[0.97] transition-all shadow-pop"
              >
                <IconSend className="w-5 h-5" />
                Телеграм-бот {TG_BOT_NAME}
              </a>
              <button
                onClick={() => go("courses")}
                className="inline-flex items-center gap-2 border border-line hover:border-lime/60 rounded-lg px-7 py-4 font-display text-sm uppercase tracking-wide transition-all hover:-translate-y-0.5"
              >
                <IconPlay className="w-4 h-4 text-lime" />
                Смотреть курсы
              </button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
