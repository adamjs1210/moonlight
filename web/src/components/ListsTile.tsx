import { useEffect, useState } from "react";
import { CheckCircle2, Circle, ShoppingCart, ListTodo, Plus, Trash2 } from "lucide-react";
import { ListItem } from "../types";

interface ListsTileProps {
  initialGrocery: ListItem[];
  initialTodo: ListItem[];
}

export function ListsTile({ initialGrocery, initialTodo }: ListsTileProps) {
  const [activeTab, setActiveTab] = useState<"grocery" | "todo">("grocery");
  const [grocery, setGrocery] = useState<ListItem[]>(initialGrocery);
  const [todo, setTodo] = useState<ListItem[]>(initialTodo);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setGrocery(initialGrocery);
  }, [initialGrocery]);

  useEffect(() => {
    setTodo(initialTodo);
  }, [initialTodo]);

  const items = activeTab === "grocery" ? grocery : todo;
  const setItems = activeTab === "grocery" ? setGrocery : setTodo;
  const doneCount = items.filter((i) => i.done).length;

  const toggleItem = async (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextDone = !target.done;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: nextDone } : item))
    );

    try {
      const res = await fetch(`/api/lists/items/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: nextDone }),
      });
      if (!res.ok) throw new Error("Failed to update item");
    } catch {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, done: target.done } : item))
      );
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || submitting) return;

    const targetTab = activeTab;
    const setTargetItems = targetTab === "grocery" ? setGrocery : setTodo;
    setSubmitting(true);

    try {
      const res = await fetch(`/api/lists/${targetTab}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (res.ok) {
        const created: ListItem = await res.json();
        setTargetItems((prev) => [...prev, created]);
        setDraft("");
      }
    } catch {
      // Fallback for standalone UI without API
      setTargetItems((prev) => [
        ...prev,
        { id: `${targetTab}-${Date.now()}`, text: trimmed, done: false },
      ]);
      setDraft("");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteItem = async (id: string) => {
    const previous = items;
    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      const res = await fetch(`/api/lists/items/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete item");
    } catch {
      setItems(previous);
    }
  };

  const clearCompleted = async () => {
    const previous = items;
    setItems((prev) => prev.filter((item) => !item.done));

    try {
      const res = await fetch(`/api/lists/${activeTab}/completed`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to clear completed");
    } catch {
      setItems(previous);
    }
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex rounded-lg bg-slate-950/60 p-0.5">
          <button
            type="button"
            onClick={() => setActiveTab("grocery")}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === "grocery"
                ? "bg-emerald-500/20 text-emerald-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Grocery</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                activeTab === "grocery"
                  ? "bg-emerald-400/25 text-emerald-100"
                  : "bg-white/10 text-slate-300"
              }`}
            >
              {grocery.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("todo")}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === "todo"
                ? "bg-sky-500/20 text-sky-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ListTodo className="h-3.5 w-3.5" />
            <span>To-Do</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                activeTab === "todo"
                  ? "bg-sky-400/25 text-sky-100"
                  : "bg-white/10 text-slate-300"
              }`}
            >
              {todo.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {doneCount > 0 && (
            <button
              type="button"
              onClick={clearCompleted}
              className="rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
            >
              Clear done
            </button>
          )}
          <span className="text-[11px] text-slate-400">
            {items.length - doneCount} left
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {items.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-500">
            Nothing on your {activeTab === "grocery" ? "grocery" : "to-do"} list yet.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group flex items-center gap-1 rounded-xl bg-slate-950/40 pr-1.5 transition hover:bg-slate-950/70"
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left text-sm"
              >
                {item.done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4 shrink-0 text-slate-500" />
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
                onClick={() => deleteItem(item.id)}
                aria-label={`Delete ${item.text}`}
                className="rounded-lg p-1.5 text-slate-500 opacity-60 transition hover:bg-white/10 hover:text-rose-300 group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={addItem} className="mt-2.5 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Add ${activeTab === "grocery" ? "grocery item" : "to-do"}...`}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          aria-label="Add item"
          className="flex items-center justify-center rounded-xl border border-white/10 bg-white/10 px-3 text-white transition hover:bg-white/20 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
