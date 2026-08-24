import { useState } from "react";
import { FAQS, TG_BOT_URL, TG_BOT_NAME } from "../lib/data";
import { Reveal, SectionHead } from "../components/ui";
import { IconSend, IconShield } from "../components/icons";

export default function Help() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
      <SectionHead
        kicker="помощь"
        title={<>Вопрос — ответ</>}
        desc="Всё, что спрашивают чаще всего. Не нашёл ответа — пиши в телеграм-бот."
      />

      <Reveal className="mt-10">
        <a
          href={TG_BOT_URL}
          target="_blank"
          rel="noreferrer"
          className="group flex flex-wrap items-center justify-between gap-4 border border-ice/40 bg-ice/[0.05] hover:bg-ice/10 rounded-xl px-6 py-5 transition-colors"
        >
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-xl bg-ice/12 border border-ice/40 text-ice flex items-center justify-center group-hover:scale-110 transition-transform">
              <IconSend className="w-6 h-6" />
            </span>
            <div>
              <div className="font-display font-bold">Телеграм-бот {TG_BOT_NAME}</div>
              <div className="text-fog text-sm">Отвечаем быстро: оплата, доступы, звёзды — всё сюда.</div>
            </div>
          </div>
          <span className="font-display text-xs uppercase tracking-wider text-ice">написать →</span>
        </a>
      </Reveal>

      <div className="mt-8 space-y-3">
        {FAQS.map((f, i) => (
          <Reveal key={f.q} delay={i * 50}>
            <div
              className={`border rounded-xl overflow-hidden transition-colors ${
                open === i ? "border-lime/50 bg-night-800" : "border-line bg-night-850 hover:border-fog/40"
              }`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 text-left px-6 py-5"
              >
                <span className="font-display font-semibold text-[0.95rem]">{f.q}</span>
                <span
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                    open === i ? "border-lime text-lime rotate-45" : "border-line text-fog"
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>
              <div
                className="grid transition-all duration-300"
                style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 text-fog leading-relaxed text-[0.95rem]">{f.a}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10">
        <div className="flex items-center gap-3 border border-line rounded-xl px-6 py-5 text-sm text-fog">
          <IconShield className="w-5 h-5 text-ice" />
          Магазин и курсы предназначены для пользователей старше 16 лет. Торговля на бирже связана с риском — начинай с суммы, которую не страшно потерять.
        </div>
      </Reveal>
    </div>
  );
}
