import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  ListTodo,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { ListItem } from "../types";

export type ListType = "grocery" | "todo";

interface ListsModalProps {
  activeList: ListType | null;
  grocery: ListItem[];
  todo: ListItem[];
  onChangeTab: (tab: ListType) => void;
  onToggleItem: (tab: ListType, id: string) => void;
  onAddItem: (tab: ListType, text: string) => Promise<void>;
  onDeleteItem: (tab: ListType, id: string) => void;
  onClearCompleted: (tab: ListType) => void;
  onClose: () => void;
}

export function ListsModal({
  activeList,
  grocery,
  todo,
  onChangeTab,
  onToggleItem,
  onAddItem,
  onDeleteItem,
  onClearCompleted,
  onClose,
}: ListsModalProps) {
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!activeList) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeList, onClose]);

  useEffect(() => {
    setDraft("");
  }, [activeList]);

  if (!activeList) return null;

  const items = activeList === "grocery" ? grocery : todo;
  const doneCount = items.filter((i) => i.done).length;
  const groceryRemaining = grocery.filter((i) => !i.done).length;
  const todoRemaining = todo.filter((i) => !i.done).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onAddItem(activeList, trimmed);
      setDraft("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeList === "grocery" ? "Grocery List" : "To-Do List"}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] min-h-[55vh] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-slate-900 p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex rounded-xl bg-slate-950/70 p-1">
            <button
              type="button"
              onClick={() => onChangeTab("grocery")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition sm:text-base ${
                activeList === "grocery"
                  ? "bg-emerald-500/20 text-emerald-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Grocery</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  activeList === "grocery"
                    ? "bg-emerald-400/25 text-emerald-100"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                {groceryRemaining}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab("todo")}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition sm:text-base ${
                activeList === "todo"
                  ? "bg-sky-500/20 text-sky-200"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ListTodo className="h-4 w-4" />
              <span>To-Do</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  activeList === "todo"
                    ? "bg-sky-400/25 text-sky-100"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                {todoRemaining}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {doneCount > 0 && (
              <button
                type="button"
                onClick={() => onClearCompleted(activeList)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white sm:text-sm"
              >
                Clear done ({doneCount})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close list"
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <div className="flex h-full min-h-32 items-center justify-center text-base text-slate-500">
              Nothing on your {activeList === "grocery" ? "grocery" : "to-do"} list yet.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="group flex items-center gap-2 rounded-xl bg-slate-950/50 pr-2 transition hover:bg-slate-950/80"
              >
                <button
                  type="button"
                  onClick={() => onToggleItem(activeList, item.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left text-base sm:text-lg"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-slate-500" />
                  )}
                  <span
                    className={`break-words ${
                      item.done ? "text-slate-500 line-through" : "text-slate-100"
                    }`}
                  >
                    {item.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(activeList, item.id)}
                  aria-label={`Delete ${item.text}`}
                  className="rounded-lg p-2 text-slate-500 opacity-70 transition hover:bg-white/10 hover:text-rose-300 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex gap-2.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Add ${activeList === "grocery" ? "grocery item" : "to-do"}...`}
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 text-base text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            aria-label="Add item"
            className="flex items-center justify-center rounded-xl border border-white/10 bg-white/10 px-4 text-white transition hover:bg-white/20 disabled:opacity-50"
          >
            <Plus className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
