import { MouseEvent, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";
import { ElfData, ElfHistoryItem } from "../types";

interface ElfTileProps {
  elf: ElfData;
  christmasTheme: boolean;
}

function getOverlayText(daysUntilChristmas: number, dateKey?: string): string {
  if (daysUntilChristmas === 0 || dateKey === "12-25") {
    return "Merry Christmas!";
  }
  if (dateKey && ["12-26", "12-27", "12-28", "12-29", "12-30"].includes(dateKey)) {
    return "Happy Holidays!";
  }
  if (dateKey === "12-31") {
    return "Happy New Year's Eve!";
  }
  if (dateKey === "01-01") {
    return "Happy New Year!";
  }
  if (dateKey === "01-02" || dateKey === "01-03") {
    return "See you next year!";
  }
  return daysUntilChristmas === 1
    ? "1 day until Christmas"
    : `${daysUntilChristmas} days until Christmas`;
}

export function ElfTile({ elf }: ElfTileProps) {
  const history: ElfHistoryItem[] =
    elf.history && elf.history.length > 0
      ? elf.history
      : elf.image_url
        ? [
            {
              date_key: elf.date_key ?? "",
              label: "Today",
              status: elf.status,
              days_until_christmas: elf.days_until_christmas,
              image_url: elf.image_url,
              joke_question: elf.joke_question,
              joke_answer: elf.joke_answer,
            },
          ]
        : [];

  const latestIndex = Math.max(0, history.length - 1);
  const [selectedIndex, setSelectedIndex] = useState(latestIndex);
  const [expanded, setExpanded] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setSelectedIndex(Math.max(0, history.length - 1));
  }, [history.length]);

  const activeEntry = history[selectedIndex] ?? history[latestIndex];
  const activeImageUrl = activeEntry?.image_url ?? elf.image_url;
  const activeDateKey = activeEntry?.date_key ?? elf.date_key;
  const activeDays = activeEntry?.days_until_christmas ?? elf.days_until_christmas;
  const activeJokeQuestion = activeEntry?.joke_question ?? elf.joke_question;
  const activeJokeAnswer = activeEntry?.joke_answer ?? elf.joke_answer;

  const canGoPrev = selectedIndex > 0;
  const canGoNext = selectedIndex < history.length - 1;
  const isViewingPast = selectedIndex < history.length - 1;

  const goPrev = (e: MouseEvent) => {
    e.stopPropagation();
    if (!canGoPrev) return;
    setSelectedIndex((prev) => Math.max(0, prev - 1));
    setShowAnswer(false);
  };

  const goNext = (e: MouseEvent) => {
    e.stopPropagation();
    if (!canGoNext) return;
    setSelectedIndex((prev) => Math.min(history.length - 1, prev + 1));
    setShowAnswer(false);
  };

  const openModal = () => {
    if (!activeImageUrl) return;
    setShowAnswer(false);
    setExpanded(true);
  };

  const closeModal = () => {
    setExpanded(false);
    setShowAnswer(false);
  };

  const countdownText = getOverlayText(activeDays, activeDateKey);

  return (
    <>
      <section
        onClick={openModal}
        className={`relative h-full min-h-40 w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md transition sm:col-span-4 ${
          activeImageUrl ? "cursor-pointer hover:border-white/25" : ""
        }`}
      >
        {activeImageUrl ? (
          <img
            src={activeImageUrl}
            alt={countdownText}
            draggable={false}
            className="h-full w-full object-contain"
          />
        ) : null}

        {isViewingPast && activeEntry?.label ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[11px] font-medium text-amber-200 backdrop-blur-sm">
            {activeEntry.label}
          </span>
        ) : null}

        {history.length > 1 ? (
          <>
            {canGoPrev ? (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous elf photo"
                className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-950/65 p-1.5 text-white/90 backdrop-blur-sm transition hover:bg-slate-950/90"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            ) : null}
            {canGoNext ? (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next elf photo"
                className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-950/65 p-1.5 text-white/90 backdrop-blur-sm transition hover:bg-slate-950/90"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : null}
          </>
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

      {expanded && activeImageUrl ? (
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

            <div className="relative bg-slate-950">
              <img
                src={activeImageUrl}
                alt={countdownText}
                className="max-h-[60vh] w-full object-contain"
              />
              {history.length > 1 ? (
                <>
                  {canGoPrev ? (
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous elf photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 p-2 text-white transition hover:bg-slate-950"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                  ) : null}
                  {canGoNext ? (
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next elf photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-950/75 p-2 text-white transition hover:bg-slate-950"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>

            <div className="space-y-3 px-4 py-3">
              <div className="flex flex-col items-center gap-0.5">
                {activeEntry?.label ? (
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {isViewingPast ? activeEntry.label : `Today · ${activeEntry.label}`}
                  </span>
                ) : null}
                <p
                  style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                  className="text-center text-2xl font-bold tracking-wide text-amber-100"
                >
                  {countdownText}
                </p>
              </div>

              {activeJokeQuestion ? (
                <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-4 text-center">
                  <p className="text-sm font-semibold uppercase tracking-wider text-amber-300">
                    {elf.name}&apos;s Holiday Joke
                  </p>
                  <p
                    style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                    className="mt-2 text-2xl font-bold leading-snug tracking-wide text-white sm:text-3xl"
                  >
                    {activeJokeQuestion}
                  </p>
                  {showAnswer && activeJokeAnswer ? (
                    <p
                      style={{ fontFamily: "'Mountains of Christmas', Georgia, serif" }}
                      className="mt-3 rounded-xl bg-emerald-500/15 px-4 py-3 text-2xl font-bold tracking-wide text-emerald-200 sm:text-3xl"
                    >
                      {activeJokeAnswer}
                    </p>
                  ) : null}
                  {activeJokeAnswer ? (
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
