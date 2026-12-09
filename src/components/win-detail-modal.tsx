import { Pencil } from "lucide-react";
import { ModalShell } from "@/components/artwork-modal";
import { Stamp } from "@/components/stamp";
import { winStampStyle, type EditableWin } from "@/components/win-form-modal";

/**
 * Read-only view of a logged win: what happened, when, and any note. The edit
 * icon in the top right hands off to the win's edit sheet.
 */
export function WinDetailModal({
  win,
  onEdit,
  onClose,
}: {
  win: EditableWin;
  onEdit: () => void;
  onClose: () => void;
}) {
  const style = winStampStyle(win.kind, win.icon, win.accent);
  const note = win.note?.trim() ?? "";
  const kindLabel = win.kind === "life_event" ? "Life event" : "Achievement";
  const date = win.achieved_on
    ? new Date(`${win.achieved_on.slice(0, 10)}T00:00:00`).toLocaleDateString("en", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <ModalShell
      title="Logged win"
      onClose={onClose}
      headerAction={
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit win"
          className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground"
        >
          <Pencil className="size-[18px]" strokeWidth={2} />
        </button>
      }
    >
      <div className="mt-2 flex flex-col items-center gap-3 text-center">
        <Stamp icon={style.icon} accent={style.accent} className="size-24" />
        <p className="font-display text-2xl leading-tight text-foreground [overflow-wrap:anywhere]">
          {win.title}
        </p>
        <p className="font-serif text-sm italic text-muted-foreground">
          {kindLabel}
          {date && ` · ${date}`}
        </p>
      </div>

      {note && (
        <section className="mt-5">
          <p className="font-heading text-sm text-foreground">Note</p>
          <p className="mt-1 whitespace-pre-wrap font-serif text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
            {note}
          </p>
        </section>
      )}
    </ModalShell>
  );
}
