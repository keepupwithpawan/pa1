import { useState } from "react";
import { FlaskConical } from "lucide-react";
import { Button } from "@/components/ui";

/** Offers test mode before the year starts, and the way out of it. */
export function TestBanner({ testing, onStart, onDelete }: { testing: boolean; onStart?: () => void; onDelete: () => Promise<boolean> }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const remove = async () => {
    if (!confirm("Delete every test entry, including test photos and changes to habits, goals and lists? Your real ones stay as they are.")) return;
    setBusy(true);
    setFailed(!(await onDelete()));
    setBusy(false);
  };

  return (
    <aside className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[8px] bg-[#ffe27a] px-4 py-3 text-sm text-black">
      <p className="flex min-w-60 flex-1 items-center gap-2.5">
        <FlaskConical size={16} className="shrink-0" />
        {failed
          ? "Couldn’t delete the test entries. Check your connection and try again."
          : testing
            ? "Test mode: pretending it’s 31 January 2027. Nothing here touches your real entries."
            : onStart
              ? "Your journal opens on 1 January. Want to try everything out first?"
              : "There are test entries left over from before the year began."}
      </p>
      {onStart ? (
        <Button className="border-black/40! hover:bg-black/10!" onClick={onStart}>Start testing</Button>
      ) : (
        <Button className="border-black/40! hover:bg-black/10!" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete test entries"}</Button>
      )}
    </aside>
  );
}
