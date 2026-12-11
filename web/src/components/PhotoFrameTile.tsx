import { MouseEvent, useEffect, useState } from "react";

const DEFAULT_INTERVAL_SECONDS = 900;

export function PhotoFrameTile() {
  const [photos, setPhotos] = useState<string[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(
    DEFAULT_INTERVAL_SECONDS
  );
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch("/api/photos")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { photos?: string[]; interval_seconds?: number } | null) => {
        if (json?.photos && json.photos.length > 0) {
          setPhotos(json.photos);
          setIndex(0);
        }
        if (
          typeof json?.interval_seconds === "number" &&
          Number.isFinite(json.interval_seconds)
        ) {
          setIntervalSeconds(Math.max(0, json.interval_seconds));
        }
      })
      .catch(() => {
        // Ignore network errors when backend is unavailable
      });
  }, []);

  useEffect(() => {
    if (photos.length <= 1 || intervalSeconds <= 0) return;

    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % photos.length);
    }, intervalSeconds * 1000);

    return () => window.clearTimeout(timer);
  }, [photos.length, intervalSeconds, index]);

  const handleTap = (event: MouseEvent<HTMLElement>) => {
    if (photos.length <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const isLeftHalf = event.clientX < rect.left + rect.width / 2;

    setIndex((prev) =>
      isLeftHalf
        ? (prev - 1 + photos.length) % photos.length
        : (prev + 1) % photos.length
    );
  };

  const currentPhoto = photos[index];

  return (
    <section
      onClick={handleTap}
      className="relative h-full min-h-40 w-full select-none overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md sm:col-span-4"
    >
      {currentPhoto ? (
        <img
          src={currentPhoto}
          alt=""
          draggable={false}
          className="h-full w-full object-contain"
        />
      ) : null}
    </section>
  );
}
