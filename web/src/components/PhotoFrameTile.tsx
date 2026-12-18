import { ChangeEvent, MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";

const DEFAULT_INTERVAL_SECONDS = 120;
const PHOTO_REFRESH_MS = 60_000;

export function PhotoFrameTile() {
  const [photos, setPhotos] = useState<string[]>([]);
  const [intervalSeconds, setIntervalSeconds] = useState(
    DEFAULT_INTERVAL_SECONDS
  );
  const [index, setIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPhotos = useCallback(() => {
    fetch("/api/photos")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { photos?: string[]; interval_seconds?: number } | null) => {
        if (json?.photos) {
          const nextPhotos = json.photos;
          setPhotos((prev) => {
            if (
              prev.length === nextPhotos.length &&
              prev.every((url, idx) => url === nextPhotos[idx])
            ) {
              return prev;
            }
            setIndex(0);
            return nextPhotos;
          });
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
    fetchPhotos();
    const refreshTimer = window.setInterval(fetchPhotos, PHOTO_REFRESH_MS);
    return () => window.clearInterval(refreshTimer);
  }, [fetchPhotos]);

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

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append("files", file));

    setUploading(true);
    try {
      const res = await fetch("/api/photos", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        fetchPhotos();
      }
    } catch {
      // Ignore network errors when backend is unavailable
    } finally {
      setUploading(false);
      event.target.value = "";
    }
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
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
          No photos yet
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        disabled={uploading}
        onClick={(e) => {
          e.stopPropagation();
          fileInputRef.current?.click();
        }}
        title="Upload photos"
        aria-label="Upload photos"
        className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-950/60 text-slate-200 backdrop-blur-sm transition hover:border-sky-400/50 hover:bg-slate-900/90 hover:text-white disabled:opacity-50"
      >
        <Upload className="h-4 w-4" />
      </button>
    </section>
  );
}
