import { useState } from "react";
import { CheckCircle2, Circle, ShoppingCart, ListTodo, Plus } from "lucide-react";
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

  const items = activeTab === "grocery" ? grocery : todo;
  const setItems = activeTab === "grocery" ? setGrocery : setTodo;

  const toggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    setItems((prev) => [
      ...prev,
      { id: `${activeTab}-${Date.now()}`, text: trimmed, done: false },
    ]);
    setDraft("");
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-2xl border border-white/10 bg-slate-900/70 p-2.5 backdrop-blur-md">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex rounded-lg bg-slate-950/60 p-0.5">
          <button
            type="button"
            onClick={() => setActiveTab("grocery")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === "grocery"
                ? "bg-emerald-500/20 text-emerald-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>Grocery</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("todo")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition ${
              activeTab === "todo"
                ? "bg-sky-500/20 text-sky-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ListTodo className="h-3.5 w-3.5" />
            <span>To-Do</span>
          </button>
        </div>
        <span className="text-[11px] text-slate-400">
          {items.filter((i) => !i.done).length} left
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-hidden">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleItem(item.id)}
            className="flex w-full items-center gap-2.5 rounded-xl bg-slate-950/40 px-3 py-2 text-left text-sm transition hover:bg-slate-950/70"
          >
            {item.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-slate-500" />
            )}
            <span className={item.done ? "text-slate-500 line-through" : "text-slate-100"}>
              {item.text}
            </span>
          </button>
        ))}
      </div>

      <form onSubmit={addItem} className="mt-3 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Add ${activeTab === "grocery" ? "grocery item" : "to-do"}...`}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-sky-400/50 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Add item"
          className="flex items-center justify-center rounded-xl border border-white/10 bg-white/10 px-3 text-white transition hover:bg-white/20"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
