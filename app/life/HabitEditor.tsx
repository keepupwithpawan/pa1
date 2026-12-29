import { Plus, Trash2 } from "lucide-react";
import { Button, IconButton, inputClass } from "@/components/ui";
import type { Habit } from "./model";

export function HabitEditor({ habits, onChange, onClose }: { habits: Habit[]; onChange: (list: Habit[]) => void; onClose: () => void }) {
  const patch = (id: string, value: Partial<Habit>) =>
    onChange(habits.map((h) => (h.id === id ? { ...h, ...value } : h)));
  const remove = (habit: Habit) => {
    if (confirm(`Remove “${habit.name}”? Its past ticks will no longer show.`)) {
      onChange(habits.filter((h) => h.id !== habit.id));
    }
  };
  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {habits.map((habit) => (
          <li key={habit.id} className="space-y-2 border-b border-black/10 pb-4 dark:border-white/10">
            <div className="flex gap-1">
              <input aria-label="Habit name" className={inputClass} value={habit.name} onChange={(e) => patch(habit.id, { name: e.target.value })} />
              <IconButton label={`Remove ${habit.name}`} className="self-center" onClick={() => remove(habit)}><Trash2 size={15} /></IconButton>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" className="size-4 accent-accent" checked={habit.core} onChange={(e) => patch(habit.id, { core: e.target.checked })} />
                Core habit
              </label>
              <label className="flex items-center gap-2">
                Days a week
                <select className="rounded-[8px] border border-black/20 bg-white px-2 py-1 dark:border-white/20 dark:bg-[#111]" value={habit.target} onChange={(e) => patch(habit.id, { target: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n}>{n}</option>)}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex justify-between">
        <Button onClick={() => onChange([...habits, { id: crypto.randomUUID(), name: "New habit", core: false, target: 7 }])}><Plus size={14} /> Add habit</Button>
        <Button primary onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}
