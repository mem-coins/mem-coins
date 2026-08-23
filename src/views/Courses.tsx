import { COURSES, PLANS, TG_BOT_URL, TG_BOT_NAME, STARS_REWARD, type Plan, type Accent } from "../lib/data";
import { type UserData, courseProgress, totalProgress, isSubActive, lessonKey } from "../lib/store";
import { Reveal, CountUp } from "../components/ui";
import { IconLock, IconCheck, IconPlay, IconClock, IconBolt, IconStar, IconSend } from "../components/icons";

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

interface CoursesProps {
  data: UserData;
  onToggle: (courseId: string, lessonId: string) => void;
  onBuy: (plan: Plan) => void;
}

export default function Courses({ data, onToggle, onBuy }: CoursesProps) {
  const unlocked = isSubActive(data.sub);
  const total = totalProgress(data.lessonsDone);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-display text-[0.7rem] tracking-[0.3em] text-tang uppercase mb-4">
            товары магазина
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-[1.06]">
            Курсы по бирже
          </h1>
          <p className="text-fog text-lg mt-4 max-w-xl">
            3 курса — один путь за руку: от нуля до первой сделки.{" "}
            {!unlocked && <span className="text-tang">Курс открывается после оплаты.</span>}
          </p>
        </div>

        <Reveal>
          <div className="bg-night-800 border border-line rounded-xl px-6 py-4 min-w-56">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-fog">общий прогресс</span>
              <span className="font-display font-bold text-lime">{total}%</span>
            </div>
            <div className="h-2 bg-night-600 rounded-full overflow-hidden">
              <div className="h-full bg-lime rounded-full transition-all duration-700" style={{ width: `${total}%` }} />
            </div>
            <div className="mt-2.5 flex items-center gap-2 text-xs text-fog-dim">
              <IconStar className="w-3.5 h-3.5 text-star" />
              {data.starsAwarded ? `+${STARS_REWARD} звёзд получено` : `${STARS_REWARD} звёзд за 3 курса`}
            </div>
          </div>
        </Reveal>
      </div>

      {!unlocked && (
        <Reveal className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-tang/[0.07] border border-tang/35 rounded-xl px-6 py-5">
            <div className="flex items-center gap-3">
              <IconLock className="w-5 h-5 text-tang" />
              <span className="text-sm text-snow/90">
                Уроки закрыты. Выбери тариф — и все 3 курса откроются сразу после оплаты.
              </span>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => onBuy(PLANS[0])}
                className="inline-flex items-center gap-2 bg-lime text-night-900 font-display font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-lg hover:bg-lime-deep transition-all active:scale-[0.97]"
              >
                <IconBolt className="w-4 h-4" /> Неделя бесплатно
              </button>
              <a
                href={TG_BOT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-line hover:border-ice/60 rounded-lg px-5 py-3 font-display text-xs uppercase tracking-wider transition-all"
              >
                <IconSend className="w-4 h-4 text-ice" /> {TG_BOT_NAME}
              </a>
            </div>
          </div>
        </Reveal>
      )}

      <div className="mt-12 space-y-8">
        {COURSES.map((c, ci) => {
          const prog = courseProgress(c.id, data.lessonsDone);
          const doneCount = c.lessons.filter((l) => data.lessonsDone[lessonKey(c.id, l.id)]).length;
          return (
            <Reveal key={c.id} delay={ci * 80}>
              <div className={`grid lg:grid-cols-[320px_1fr] border rounded-2xl overflow-hidden ${unlocked ? ACCENT_BORDER[c.accent] : "border-line"} bg-night-800`}>
                {/* course side */}
                <div className={`relative p-7 flex flex-col border-b lg:border-b-0 lg:border-r ${unlocked ? ACCENT_BORDER[c.accent] : "border-line"} bg-night-850/50`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-display font-extrabold text-6xl ${unlocked ? ACCENT_TEXT[c.accent] : "text-fog-dim"}`}>
                      {c.num}
                    </span>
                    {unlocked ? (
                      prog === 100 ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-display uppercase tracking-wider text-night-900 bg-lime rounded-full px-3 py-1.5 font-bold">
                          <IconCheck className="w-3.5 h-3.5" /> пройден
                        </span>
                      ) : (
                        <span className={`text-xs font-display uppercase tracking-wider ${ACCENT_TEXT[c.accent]}`}>
                          {doneCount}/{c.lessons.length}
                        </span>
                      )
                    ) : (
                      <IconLock className="w-6 h-6 text-fog-dim" />
                    )}
                  </div>
                  <h2 className="font-display font-bold text-2xl mt-3">{c.title}</h2>
                  <div className={`text-sm ${unlocked ? ACCENT_TEXT[c.accent] : "text-fog-dim"} mt-1`}>{c.tagline}</div>
                  <p className="text-fog text-sm leading-relaxed mt-3">{c.desc}</p>

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between text-xs text-fog mb-2">
                      <span>прогресс курса</span>
                      <span className={unlocked ? ACCENT_TEXT[c.accent] : "text-fog-dim"}>{prog}%</span>
                    </div>
                    <div className="h-1.5 bg-night-600 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${unlocked ? ACCENT_BG[c.accent] : "bg-fog-dim"}`}
                        style={{ width: `${prog}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* lessons */}
                <div className="relative p-7">
                  {!unlocked && (
                    <div className="absolute inset-0 z-10 bg-night-900/55 backdrop-blur-[3px] flex flex-col items-center justify-center gap-3 text-center px-6">
                      <span className="w-12 h-12 rounded-xl border border-tang/50 bg-tang/10 text-tang flex items-center justify-center">
                        <IconLock className="w-6 h-6" />
                      </span>
                      <div className="font-display font-bold">Открывается после оплаты</div>
                      <button
                        onClick={() => onBuy(PLANS[0])}
                        className="mt-1 text-xs text-lime hover:text-snow underline underline-offset-4 transition-colors"
                      >
                        Начать с бесплатной недели →
                      </button>
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {c.lessons.map((l, li) => {
                      const done = !!data.lessonsDone[lessonKey(c.id, l.id)];
                      return (
                        <button
                          key={l.id}
                          onClick={() => unlocked && onToggle(c.id, l.id)}
                          disabled={!unlocked}
                          className={`group flex items-start gap-3.5 text-left border rounded-xl px-4.5 py-4 transition-all ${
                            done
                              ? `${ACCENT_BORDER[c.accent]} bg-night-700`
                              : "border-line hover:border-fog/40"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                              done
                                ? `${ACCENT_BG[c.accent]} border-transparent text-night-900`
                                : "border-fog-dim group-hover:border-fog"
                            }`}
                          >
                            {done && <IconCheck className="w-3.5 h-3.5" />}
                          </span>
                          <span>
                            <span className={`block text-sm font-medium ${done ? "text-fog line-through" : "text-snow"}`}>
                              {li + 1}. {l.title}
                            </span>
                            <span className="mt-1 flex items-center gap-1.5 text-xs text-fog-dim">
                              <IconPlay className={`w-3 h-3 ${ACCENT_TEXT[c.accent]}`} />
                              видео · <IconClock className="w-3 h-3" /> {l.minutes} мин
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-star/35 bg-star/[0.05] rounded-xl px-6 py-5">
          <div className="flex items-center gap-4">
            <span className="coin-spin w-11 h-11 rounded-full bg-star text-night-900 flex items-center justify-center">
              <IconStar className="w-5 h-5" />
            </span>
            <div>
              <div className="font-display font-bold">
                За 3 курса — <CountUp to={STARS_REWARD} className="text-star" /> звёзд
              </div>
              <div className="text-fog text-sm">Одноразово. Навсегда. Отметь все уроки — и награда твоя.</div>
            </div>
          </div>
          <div className={`font-display text-xs uppercase tracking-widest px-4 py-2 rounded-full border ${data.starsAwarded ? "border-star/60 text-star" : "border-line text-fog-dim"}`}>
            {data.starsAwarded ? "получено ✓" : "ещё не получено"}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
