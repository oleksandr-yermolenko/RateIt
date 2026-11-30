export function getRatingTextClass(rating: number): string {
  if (rating >= 7.5) return "text-emerald-400";
  if (rating >= 5) return "text-amber-400";
  if (rating > 0) return "text-red-400";
  return "text-zinc-500";
}

export function getRatingBadgeClass(rating: number): string {
  if (rating >= 7.5) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
  if (rating >= 5) return "bg-amber-500/15 text-amber-400 border-amber-500/30";
  if (rating > 0) return "bg-red-500/15 text-red-400 border-red-500/30";
  return "bg-zinc-900/70 text-zinc-400 border-zinc-800";
}
