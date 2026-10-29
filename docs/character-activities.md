# Character activity artwork

Asset: `public/assets/caitlyn-activities.png`
Created with the built-in image editing tool using `public/assets/caitlyn-poses.png` as the character reference.

Prompt: Create a transparent three-cell sprite sheet matching Caitlyn’s existing identity, clothes, colors, and illustrated style. In equal square cells, show her reclining asleep with head upper-left and feet lower-right; seated with an open book; and standing with a tilted sage watering can. Keep complete opaque figures on a transparent background, without furniture, labels, or scenery.

The reclining pose is placed on the bed; the reading pose on the armchair. The watering pose faces the shelf plant. Walking uses the existing side pose; room changes use the existing front pose.

## Ivy sequence

The built-in image editor produced `shelf-clean.png` (remove just the ivy, retain shelf/books and framing), `ivy-pot.png` (isolate just the potted trailing ivy on transparent alpha), and `caitlyn-lifting.png` (same character facing right with both hands raised to lift the plant, followed by background-only extraction). These local assets allow reach → lower → place on table → water to animate independently. Movement or room navigation cancels unfinished steps and their timers.
