import { useState } from "react";
import { Check, X } from "lucide-react";
import { Bar, IconButton, PageTitle, Window, inputClass } from "@/components/ui";
import { QUARTER_COLORS, YEAR, rupees, type Item, type Quarter } from "./model";

function Checklist({ items, onChange, priced, addLabel }: { items: Item[]; onChange: (items: Item[]) => void; priced?: boolean; addLabel: string }) {
  const [draft, setDraft] = useState("");
  const patch = (index: number, value: Partial<Item>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...value } : item)));
  // Finished items sink to the bottom without changing the saved order.
  const rows = items.map((item, index) => ({ item, index })).sort((a, b) => Number(a.item.d) - Number(b.item.d));
  return (
    <>
      <ul className="mb-3">
        {rows.map(({ item, index }) => (
          <li key={index} className="flex items-center gap-2 border-b border-black/10 py-1.5 dark:border-white/10">
            <label className="flex flex-1 cursor-pointer items-center gap-3 py-1 text-sm">
              <input type="checkbox" checked={item.d} onChange={(e) => patch(index, { d: e.target.checked })} className="peer sr-only" />
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-black/40 text-transparent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 dark:border-white/30 dark:peer-checked:border-[#8fe0b6] dark:peer-checked:bg-[#8fe0b6] dark:peer-checked:text-black">
                <Check size={12} strokeWidth={3} />
              </span>
              <span className={item.d ? "text-gray-500 line-through dark:text-zinc-500" : ""}>{item.t}</span>
            </label>
            {priced && (
              <input
                aria-label={`Price of ${item.t} in rupees`}
                inputMode="numeric"
                placeholder="₹ price"
                value={item.p ? rupees(item.p) : ""}
                onChange={(e) => patch(index, { p: Number(e.target.value.replace(/\D/g, "")) || undefined })}
                className="w-24 rounded-[8px] bg-transparent px-2 py-1 text-right text-sm tabular-nums outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-accent dark:placeholder:text-zinc-600"
              />
            )}
            <IconButton label={`Remove ${item.t}`} onClick={() => confirm(`Remove “${item.t}”?`) && onChange(items.filter((_, i) => i !== index))}><X size={14} /></IconButton>
          </li>
        ))}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          onChange([...items, { t: draft.trim(), d: false }]);
          setDraft("");
        }}
      >
        <input aria-label={addLabel} placeholder={`${addLabel}, then press enter`} value={draft} onChange={(e) => setDraft(e.target.value)} className={inputClass} />
      </form>
    </>
  );
}

export function GoalsView({ goals, today, status, onChange }: { goals: Quarter[]; today: Date; status: string; onChange: (goals: Quarter[]) => void }) {
  const current = today.getFullYear() === YEAR ? Math.floor(today.getMonth() / 3) : -1;
  const all = goals.flatMap((g) => g.items);
  return (
    <>
      <PageTitle pill={status} title="The route">
        {all.length ? `${all.filter((i) => i.d).length} of ${all.length} goals done.` : "Give each quarter a few goals."}
      </PageTitle>
      <div className="grid items-start gap-6 md:grid-cols-2">
        {goals.map((quarter, index) => {
          const done = quarter.items.filter((i) => i.d).length;
          return (
            <Window key={quarter.q} color={QUARTER_COLORS[index]} name={`quarter-${index + 1}.txt`}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-2xl italic">{quarter.q}</h3>
                <span className="shrink-0 text-xs text-gray-500 dark:text-zinc-400">{index === current && "Now, "}{done} of {quarter.items.length}</span>
              </div>
              <div className="mb-3"><Bar value={done} max={quarter.items.length} label={quarter.q} color={QUARTER_COLORS[index]} /></div>
              <Checklist
                items={quarter.items}
                addLabel="Add a goal"
                onChange={(items) => onChange(goals.map((g, i) => (i === index ? { ...g, items } : g)))}
              />
            </Window>
          );
        })}
      </div>
    </>
  );
}

export function BuyView({ items, status, onChange }: { items: Item[]; status: string; onChange: (items: Item[]) => void }) {
  const left = items.filter((i) => !i.d).reduce((sum, i) => sum + (i.p ?? 0), 0);
  return (
    <>
      <PageTitle pill={status} title="Things to buy">
        {items.length ? `${items.filter((i) => i.d).length} of ${items.length} bought.` : "Nothing on the list yet."}
        {left > 0 && ` ${rupees(left)} still to go.`}
      </PageTitle>
      <Window name="wishlist.txt" className="mx-auto max-w-2xl">
        <Checklist items={items} priced addLabel="Add an item" onChange={onChange} />
      </Window>
    </>
  );
}
