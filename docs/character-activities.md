# Character activity artwork

Asset: `public/assets/caitlyn-activities.png`
Created with the built-in image editing tool using `public/assets/caitlyn-poses.png` as the character reference.

Prompt: Create a transparent three-cell sprite sheet matching Caitlyn’s existing identity, clothes, colors, and illustrated style. In equal square cells, show her reclining asleep with head upper-left and feet lower-right; seated with an open book; and standing with a tilted sage watering can. Keep complete opaque figures on a transparent background, without furniture, labels, or scenery.

The reclining pose is placed on the bed; the reading pose on the armchair. The watering pose faces the shelf plant. Walking uses the existing side pose; room changes use the existing front pose.

## Ivy sequence

The built-in image editor produced `shelf-clean.png` (remove just the ivy, retain shelf/books and framing), `ivy-pot.png` (isolate just the potted trailing ivy on transparent alpha), and `caitlyn-lifting.png` (same character facing right with both hands raised to lift the plant, followed by background-only extraction). These local assets allow reach → lower → place on table → water to animate independently. Movement or room navigation cancels unfinished steps and their timers.

## Lifting pose repair and return

`public/assets/caitlyn-lifting-v2.png` is the corrected lifting sprite, produced with the built-in image editor. Prompt: repair the duplicated sleeve/chest anatomy into exactly two naturally attached arms, two sleeves, one blouse torso and neckline; preserve the character, pose, clothes and transparent background. The original sprite is retained for reference.

The watering sequence now continues automatically through pickup → return to shelf → settle → idle. All done triggers pickup immediately. Cancelled activities clear their timers and restore the plant to its shelf.

The foreground-hand correction uses `public/assets/caitlyn-lifting-v3.png`. Built-in image edit prompt: connect the near arm visibly to the near shoulder, extend it across the front of the chest with the palm raised right, and place it in front of the far arm; retain exactly two arms and hands, character identity, clothes and transparent background. The pot now renders behind the supporting hands during lifting and replacing, while keeping its normal table layer during watering.

## Eating after cooking

`public/assets/caitlyn-eating.png` was created with the built-in image editor from the character guide. Prompt: two aligned front-facing full-body frames of the same character, first holding a toasted sandwich at chest level and second raising it to her mouth for a bite; hands in front, same clothes/identity, transparent background. Cooking now advances to a short turn, a five-second eating animation using those frames, then standing. Movement and room changes cancel the sequence cleanly.
