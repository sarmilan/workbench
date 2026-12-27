# Pets

The pet is the creature at the bottom of the rail. It is the session's body language: one glance should say whether the agent is working, whether the branch is moving, and whether something is stuck. It is not a control. Picking a creature is a preference, remembered for every session.

It lives only on the rail, and only when the pane is at least 24 rows tall and wide enough for the sprite. In iTerm2 it is one inline picture: the creature, its habitat, and a floor line that lines up with the input rule in the pane beside it. Elsewhere it falls back to text blocks. The picture updates about five times a second.

## The cast

Three creatures. Each one has a habitat, a walk, a baby, and four drawings as it grows.

| Creature | Habitat | How it walks | Baby |
| --- | --- | --- | --- |
| Snail | Woodland: ferns, mushrooms, pebbles, soil | Stretches forward, then the shell catches up. Two eye stalks. | A tiny shell and body |
| Turtle | Pond: reeds, grass, rocks, mud | Steps with front and back legs swapping. Tucks into its shell to sleep. | A small shell on four legs |
| Crab | Beach: sand, seaweed, shells, pebbles | Sideways. It never turns around; it just walks the other way. Claws open and shut with each step. | A tiny crab |

![the four snail stages walking through the woodland](media/pets/snail-stages-walk.gif)

![the four turtle stages walking through the pond, labelled hatchling to heavy](media/pets/turtle-stages-walk.gif)

![the four crab stages scuttling along the beach](media/pets/crab-stages-walk.gif)

`c`, or **Pet** in the rail's settings, cycles them. The choice is saved in `~/.claude/session-rail/mascot.json`.

Plants are laid out once for a given width, so the scenery stays put. Tall plants lean back and forth about once a second. The reeds lean harder when the turtle hops, and the beach kicks up a little sand while the crab is moving.

## What a glance is supposed to tell you

Each channel carries one fact. They stack: a heavy crab can be hurrying, trailed by two babies, with a bee overhead and a red puff.

| What you see | What it means |
| --- | --- |
| Which creature, and its habitat | Your pick. Nothing about the session. |
| Where it lives on the strip, left to right | How much of the branch's brief is Done. With no brief, how full the context window is. |
| How grown-up it looks | How close the branch is to being finished and compacted. With no brief, how full this sitting's window is. |
| Walking, hurrying, fidgeting, or asleep | Whether work is happening, or it is your move, or nothing is. |
| Where it faces | Waiting for you: it looks left, toward the agent pane, and fidgets. |
| A hop, a shake, a gold mark | The branch is far along. Heavy means ready to merge. |
| A brow, a heavier stomp, then a bulkier body | The context window filling, at any stage. 50% furrows, 80% stomps, 85% bulks up. |
| A red `[!!!]` | The window is in the critical band (on at 85%, off below 80%). This is not the gold mark. |
| A pale ring, then a smaller pet | A stage just went up, or a compact just shrank it back. |
| Markers on the road, and a gold sparkle | Chunks that are Done. The sparkle is the one that just finished. A stage-up in the same moment plays the ring instead. |
| A yellow `?`, standing still, growing pushier | This branch's brief is not approved yet. The longer it waits, the bigger the mark. |
| A blue hourglass | The prompt cache is in its last stretch, with a big context in it: about to be compacted, or about to go cold. |
| A blue snowflake and a shiver | The prompt cache went cold with a big context in it. The next turn sends the whole history again. |
| Blue swirls and a hop | The session was just compacted while its cache was still warm. |
| A flinch, a red puff, then a droop | A tool call failed. The droop stays until a later call succeeds. |
| A bee, butterfly, dragonfly, or ladybird | A subagent is running. Its colour matches that subagent in Now. |
| A `+n` | More subagents or shells than the strip can draw. |
| A baby of the same creature, trailing behind | A background shell is running. |

The floor is the branch's road.

- No brief, and the window's size is known: its home is the context fill, left when the sitting has just started, right as the window fills.
- No brief, and the window's size is not known yet: it wanders the whole strip.
- A brief that is not approved yet: it stays at the left edge.
- Approved, or approved and then edited: its home moves right by the share of chunks marked Done. It paces a few columns either side of that home, and walks straight there when a chunk flips. Each Done chunk also leaves a marker on the road behind it: a mushroom in the woodland, a lily pad on the pond, a shell on the beach. The moment a chunk flips, the pet hops and a gold sparkle pops.

![a chunk is marked done: the turtle hops, a gold sparkle pops, a lily pad drops and it walks to its new spot](media/reactions/done.gif)

Position and the trail are the fine reading of progress. The stage is the coarse one.

## Stages

The same four stages for every creature. A brief grows it toward the merge. A checkout with no brief grows it from the context window, and a compaction drops that window, so the pet hatches again. Heavy is only the finished brief. A full window does not put on the gold mark. It can still bulk up and flash `[!!!]`, on whatever stage the brief (or the window) already chose.

![with no brief, the turtle goes from hatchling to juvenile to adult as the context window fills](media/pets/turtle-grows-with-context.gif)

![turtle hatchling, juvenile, adult and heavy side by side in the pond](media/pets/turtle-stages.png)

![snail hatchling, juvenile, adult and heavy side by side in the woodland](media/pets/snail-stages.png)

![crab hatchling, juvenile, adult and heavy side by side on the beach](media/pets/crab-stages.png)

| Stage | When | How it looks | How it moves |
| --- | --- | --- | --- |
| Hatchling | The brief is not approved, or there is no brief and the window is under 5% full | Pale and small. Big head on the turtle, nubs on the crab, a little coiled shell on the snail. | Slowest walk. No hop. |
| Juvenile | Approved, nothing Done yet. Or no brief, and the window is under 20% full | The everyday creature: green shell, orange crab, woodland snail. | Normal walk. |
| Adult | At least one chunk Done, not all of them. Or no brief, and the window is 20% full or more | Darker, with a brow. The turtle grows a ridge, the crab grows shell spots and a fourth pair of legs. | Faster, and a small hop now and then. |
| Heavy | Every chunk Done | Bigger, a row taller. Spikes, a scowl. The turtle's shell goes amber, the crab wears a gold crown. | Bigger hops, the body shakes, and a gold mark pops over it. The prompt is: merge it and let the session compact. |

A stage-up swaps to the new drawing and pops a ring of sparks for about four ticks (a gold `*` in the text fallback). Two ups in the same moment are one pop, on the final stage. A compact, or any step down, dips and draws the sparks inward, then swaps to the smaller pet. If that compact was a warm cache, the blue swirl plays after the shrink, not on top of `[!!!]`. From adult on, the hop is shared by every creature. The gold mark and the shake belong only to heavy.

![every chunk done: the heavy amber turtle hops, rattles and flashes the gold mark, with its done chunks marked on the road behind it](media/reactions/heavy.gif)

Sleep, the gate, and a failure all interrupt this. Asleep, the gold mark hides and the hops stop. Held by the gate, it freezes on the spot. A failure shakes it for a moment whatever the stage, then leaves the droop.

## Motion

A tick is about 200ms.

**Walk.** Two frames. The snail and the turtle move on one of them, so they lumber. The crab moves on both, so it scuttles. Every few seconds it blinks.

**Hurry.** While the current session is busy, or any background task is running, it takes a step every tick. It also hurries while it is walking to a new home after a chunk is marked Done, then settles back into a pace.

**Waiting.** When the turn has ended and it is your move, it stops walking, faces left toward the agent pane, and fidgets. It does not lie down. A crab has no face to turn, so it snaps a claw instead. After an hour with no new turn, waiting becomes idle. This follows the activity feed the hooks write. Claude's own session file can still say busy after the turn has ended; the feed wins. A background shell, a monitor, or a subagent the turn left running keeps the pet busy.

![your move: the turtle stops, faces left toward the agent pane and fidgets](media/reactions/waiting.gif)

**Fidget.** Every few seconds of ordinary walking it pauses for a short beat. The snail holds a long stretch, the turtle pops its head up, the crab snaps the near claw. Waking from sleep is the same beat, with a small hop.

**Sleep.** After a minute of idle, with nothing busy and with nobody waiting, it stops. Zs float up. The turtle pulls into its shell, the crab folds its claws, the snail lowers its body. Any new work wakes it with a stretch.

![after a minute of idle the turtle tucks into its shell, zs float up, its baby tucked beside it](media/reactions/sleep.gif)

**Hop and shake.** Adult hops a short arc about every three seconds. Heavy hops twice as often, higher, and sometimes rattles in place. A chunk just marked Done hops once, higher, whatever the stage. Clearing a finished worktree hops once the same way, with nothing new over its head.

**Flinch.** A failed tool call shakes the body and pops a red-and-orange puff for a second and a half. The fliers scatter and the babies duck behind it. After the puff, a small red droop stays, and the body sits a little lower, until a later tool call succeeds. A refusal from the brief gate does not flinch. Red on the puff is only a failure; the context `[!!!]` is the other red. A failed test gate is the same flinch and the same droop. The rail's one line under Now names it (`tests failed`); there is no separate mark.

![a tool call fails: the crab shakes, a red puff pops, the fliers scatter, the baby hides behind it, then a small red droop stays](media/reactions/flinch.gif)

**The cache.** Only Claude's main conversation, and only while 50k tokens or more are in it, since a small context is cheap to send again. In the cache's last stretch (the last 10 minutes of a plan's hour, the last minute of an API key's 5 minutes) a blue hourglass hangs over it. The rail compacts a waiting session in that stretch, so the hourglass usually shows for the moment the compaction takes. It stays when **Before cache cold** is off. If the cache runs out anyway (that setting off, or a laptop that slept through it), the hourglass becomes a blue snowflake and the pet shivers once. Asleep, the snowflake takes the place of the Zs. The next request warms the cache and the snowflake goes. A warm compact pops blue swirls either side of it with a hop, like the Done sparkle in blue, after the shrink if the pet is also hatching down. With no brief the window drops too, so it shrinks back to a hatchling. The context brow, stomp and `[!!!]` still do, from the same window reading.

![a waiting crab with a blue hourglass: the prompt cache is in its last stretch](media/reactions/cache-hourglass.gif)

![the cache goes cold: the hourglass becomes a blue snowflake and the crab shivers once](media/reactions/cache-cold.gif)

![a warm compact: the turtle hops with blue swirls either side](media/reactions/cache-warm-compact.gif)

**Building.** Context is its own channel, whether or not a brief owns the stage. Under 50% the walk is ordinary. From 50% it wears a brow on the stage it already is (off again below 45%). From 80% it stomps: the turtle hops on the heavy arc, the snail bounces shell and all, the crab dips and snaps a claw. From 85% the body bulks — a darker snail shell, an amber turtle, a flushed crab — without the gold crown and without the gold READY mark. If the turn has ended, the turtle and the snail face left and stomp in place; the crab stays sideways and snaps.

**Held.** While the branch has a brief that is not approved yet, the pet stands still, awake, with a yellow `?` over its head. For the first 8 seconds the mark bobs at its old size. From 8 to 12 seconds it grows to twice that (the strip's cap; the story GIF's close-up is larger than the rail) and puffs a little steam. After 12 seconds it holds that size and dims every few ticks. The snail's eye stalks look up at it. Approving it, including an approval kept after an edit (`changed` does not count as unapproved), plays a short vanish and lets it walk. A branch with no brief is not held, and neither is simply waiting for you.

![a hatchling snail standing still at the left edge with a yellow ? over its head, babies piled at its heel](media/reactions/held.gif)

## Company

**Visitors** are the fliers. One appears for each running subagent, counting both a subagent call on the main thread and a background subagent. They arrive in a fixed order: bee, butterfly, dragonfly, ladybird, then the bee again. At most four are drawn. Each is tinted with its subagent's colour from the Now list, so a bee can be matched to a name. Each flies in from an edge and hovers to one side of the pet. While the agent is busy they wobble high. While it is quiet they settle low. A failed tool sends them scattering, then they come back. They fly off the nearest edge when their subagent finishes. A fifth subagent draws a `+n` instead of a fifth flier.

**Babies** trail behind, one per running background shell, at most three. They face the way the parent walks and bob. They bunch up behind it when the strip is crowded. While it sleeps they tuck down beside it. While the brief is unapproved they pile up at its heel. On a flinch they hide behind it. They are not shells started by a subagent. Those subagents are visitors. A fourth shell draws a `+n`.

![five subagents and two shells: a bee, butterfly, dragonfly and ladybird hover, a +1 badge for the fifth, two baby snails trail behind](media/reactions/visitors.gif)

## What the pet does not say

These are true of the session and invisible on the strip.

- **Which thing failed.** The droop says a call failed and has not been followed by a success. The rail's activity list is where the failed call stays, with its name.
- **Which subagent is which, by name.** The flier's colour matches the Now list. The name itself stays in that list. Past four, the extras are only a count.
- **How the middle of a stage feels.** Two chunks of eight and seven of eight are both "adult". The home spot and the trail of markers are what separate them. The pet still paces around its spot, so the trail is the clearer of the two.
- **How long the cache has left.** The hourglass is only its last stretch. The minutes stay in Context's Cache row.
- **The exact token count, reviews, checks, or rate limits.** The count stays in Context. With no brief, the pet's size and its place on the strip are that fill, and nothing finer. A brief's stages ignore the window; the brow, the stomp and `[!!!]` do not. The pet never mentions reviews, checks, or rate limits. When a band is on, Context can carry one line (`brief waiting for approval`, `context 85%, compact or wrap up?`).

Red is a failed tool, or the context `[!!!]`. Gold is "ready to merge", "a chunk just finished", and the stage-up ring. Yellow is only the unapproved brief. Blue is only the prompt cache.

The marks take turns over its head, the first that applies: asleep, the cold-cache snowflake (otherwise the Zs); the red puff; the stage pop or the compact shrink; the gate's `?`; the droop; the Done sparkle; context `[!!!]` (hidden while a warm swirl is playing); the snowflake; the hourglass; then the gold ready mark. The ready mark is only brief-heavy. Context-bulk never wears it.

## Where this lives

- `bin/creatures.mjs`: the three creatures, their four drawings, and their babies.
- `bin/habitats.mjs`: woodland, pond, beach.
- `bin/visitors.mjs`: the four fliers and how they flock.
- `bin/mascot.mjs`: walking, sleep, stages, the road, marks, and the picture. `bin/petreact.mjs` is the timing and the mark priority.
- `bin/rail.mjs`: wires the pet to the brief, the session, subagents, shells, failures, the gate, and the cache (`bin/cache.mjs`).
