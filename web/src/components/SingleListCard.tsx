import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  ListTodo,
  Maximize2,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { ListItem } from "../types";
import { ListType } from "./ListsModal";

interface SingleListCardProps {
  type: ListType;
  items: ListItem[];
  onToggleItem: (tab: ListType, id: string) => void;
  onAddItem: (tab: ListType, text: string) => Promise<void>;
  onDeleteItem: (tab: ListType, id: string) => void;
  onExpand: (tab: ListType) => void;
}

export function SingleListCard({
  type,
  items,
  onToggleItem,
  onAddItem,
  onDeleteItem,
  onExpand,
}: SingleListCardProps) {
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isGrocery = type === "grocery";
  const remaining = items.filter((item) => !item.done).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onAddItem(type, trimmed);
      setDraft("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2 backdrop-blur-md">
      <div className="mb-1 flex shrink-0 items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onExpand(type)}
          className="flex min-w-0 items-center gap-1.5 text-left transition hover:opacity-80"
        >
          {isGrocery ? (
            <ShoppingCart className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          ) : (
            <ListTodo className="h-3.5 w-3.5 shrink-0 text-sky-400" />
          )}
          <h2 className="truncate text-xs font-semibold text-white sm:text-sm">
            {isGrocery ? "Grocery" : "To-Do"}
          </h2>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
              isGrocery
                ? "bg-emerald-400/20 text-emerald-200"
                : "bg-sky-400/20 text-sky-200"
            }`}
          >
            {remaining}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onExpand(type)}
          aria-label={`Expand ${isGrocery ? "Grocery" : "To-Do"} list`}
          className="rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {items.length === 0 ? (
          <div className="flex h-full min-h-8 items-center justify-center text-[11px] text-slate-500">
            Empty
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group flex items-center gap-1 rounded-lg bg-slate-950/45 pr-1 transition hover:bg-slate-950/75"
            >
              <button
                type="button"
                onClick={() => onToggleItem(type, item.id)}
                className="flex min-w-0 flex-1 items-center gap-1.5 px-2 py-1 text-left text-xs sm:text-sm"
              >
                {item.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                )}
                <span
                  className={`truncate ${
                    item.done ? "text-slate-500 line-through" : "text-slate-100"
                  }`}
                >
                  {item.text}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteItem(type, item.id)}
                aria-label={`Delete ${item.text}`}
                className="rounded p-1 text-slate-500 opacity-60 transition hover:bg-white/10 hover:text-rose-300 group-hover:opacity-100"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-1.5 flex shrink-0 gap-1">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Add ${isGrocery ? "item" : "task"}...`}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950/60 px-2 py-1 text-xs text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          aria-label="Add item"
          className="flex items-center justify-center rounded-lg border border-white/10 bg-white/10 px-2 text-white transition hover:bg-white/20 disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </form>
    </section>
  );
}
