// When an approval becomes a message the agent is sent. Pure: no Node APIs.
// Claude's poll (hooks/goahead.ts, the same rule) and Grok's watcher both use it. The desk and the
// Grok hook also send the line themselves, and mark the watch record so the poll does not send it again.

export function goAheadLine(branch, { changed = false, firstChunk } = {}) {
  if (changed) return `The change to the brief for ${branch} is approved. Carry on with the plan as it stands now.`;
  return `The brief for ${branch} is approved. Start on chunk 1${firstChunk ? ` (${firstChunk})` : ''} and work through the chunks, finishing each one as the brief's procedure says.`;
}

// `prev` is what the last poll saw (null before the first). An approval only counts when it is newer
// than one already seen on the same branch, so a brief approved before the session started says nothing.
export function goAhead(prev, now, firstChunk) {
  if (!prev || prev.branch !== now.branch || now.approvedAt == null) return null;
  if (prev.approvedAt != null && now.approvedAt <= prev.approvedAt) return null;
  return goAheadLine(now.branch, { changed: prev.approvedAt != null, firstChunk });
}

// True when this approval was already typed in, so a later poll must not type it again.
export function alreadyTold(watch, seen) {
  const told = watch?.told;
  return Boolean(seen && told && told.branch === seen.branch && told.approvedAt != null && told.approvedAt === seen.approvedAt);
}

// Claim the approval, ask `type` to send the line, and keep the claim only when that send landed.
// A failed send restores the previous mark, so the idle poll can try again.
export function deliverGoAhead({ watch, branch, approvedAt, changed, firstChunk, type }) {
  const seen = { branch, approvedAt };
  const text = goAheadLine(branch, { changed, firstChunk });
  const prior = watch?.approval ?? null;
  const claimed = { ...(watch || {}), approval: seen, told: seen };
  if (type(text)) return { watch: claimed, typed: true, text };
  const released = { ...(watch || {}) };
  delete released.told;
  released.approval = prior?.branch === branch ? prior : { branch, approvedAt: null };
  return { watch: released, typed: false, text };
}
