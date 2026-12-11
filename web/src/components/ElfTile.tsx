import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { ElfData } from "../types";

interface ElfTileProps {
  elf: ElfData;
  christmasTheme: boolean;
}

export function ElfTile({ elf, christmasTheme }: ElfTileProps) {
  const [expanded, setExpanded] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const openModal = () => {
    if (!elf.image_url) return;
    setShowAnswer(false);
    setExpanded(true);
  };

  const closeModal = () => {
    setExpanded(false);
    setShowAnswer(false);
  };

  const getOverlayText = (): string => {
    if (elf.days_until_christmas === 0 || elf.date_key === "12-25") {
      return "Merry Christmas!";
    }
    if (elf.date_key && ["12-26", "12-27", "12-28", "12-29", "12-30"].includes(elf.date_key)) {
      return "Happy Holidays!";
    }
    if (elf.date_key === "12-31") {
      return "Happy New Year's Eve!";
    }
    if (elf.date_key === "01-01") {
      return "Happy New Year!";
    }
    if (elf.date_key === "01-02" || elf.date_key === "01-03") {
      return "See you next year!";
    }
    return elf.days_until_christmas === 1
      ? "1 day until Christmas"
      : `${elf.days_until_christmas} days until Christmas`;
  };

  const countdownText = getOverlayText();

  return (
    <>
      <section
        onClick={openModal}
        className={`relative h-full min-h-40 w-full select-none overflow-hidden rounded-2xl border transition ${
          elf.image_url ? "cursor-pointer hover:border-rose-300/50" : ""
        } ${
          christmasTheme
            ? "border-rose-400/30 bg-gradient-to-br from-rose-950/70 via-slate-900/80 to-emerald-950/70"
            : "border-white/10 bg-slate-900/70"
        }`}
      >
        {elf.image_url ? (
          <img
            src={elf.image_url}
            alt={countdownText}
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent px-3 pb-2.5 pt-8 text-center">
          <p
            style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
            className="text-2xl font-bold tracking-wide text-amber-100 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] sm:text-3xl"
          >
            {countdownText}
          </p>
        </div>
      </section>

      {expanded && elf.image_url ? (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-rose-400/30 bg-slate-900 shadow-2xl"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close elf photo"
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-950/70 p-1.5 text-white transition hover:bg-slate-950"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={elf.image_url}
              alt={countdownText}
              className="max-h-[60vh] w-full bg-slate-950 object-contain"
            />
            <div className="space-y-3 px-4 py-3">
              <p
                style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                className="text-center text-2xl font-bold tracking-wide text-amber-100"
              >
                {countdownText}
              </p>

              {elf.joke_question ? (
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-center">
                  <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">
                    {elf.name}&apos;s Holiday Joke
                  </p>
                  <p
                    style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                    className="mt-2 text-2xl font-bold leading-snug tracking-wide text-white sm:text-3xl"
                  >
                    {elf.joke_question}
                  </p>
                  {showAnswer && elf.joke_answer ? (
                    <p
                      style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                      className="mt-3 rounded-xl bg-emerald-500/15 px-4 py-3 text-2xl font-bold tracking-wide text-emerald-200 sm:text-3xl"
                    >
                      {elf.joke_answer}
                    </p>
                  ) : null}
                  {elf.joke_answer ? (
                    <button
                      type="button"
                      onClick={() => setShowAnswer((prev) => !prev)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-base font-semibold text-white transition hover:bg-rose-400"
                    >
                      <Sparkles className="h-4 w-4" />
                      {showAnswer ? "Hide Answer" : "Reveal Answer"}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
