import { cn } from "@/lib/utils"

export function PageFooter({ note, className }) {
  return (
    <footer className={cn("flex flex-wrap items-start justify-between gap-2 pt-1.5", className)}>
      
      {note && <p className="text-[10px] text-subtle">{note}</p>}
    </footer>
  )
}
