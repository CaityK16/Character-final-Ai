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

## Watching television

`public/assets/caitlyn-sitting-back.png` is a transparent single pose generated from the existing directional character sheet: Caitlyn seated cross-legged, viewed directly from behind, with the same wavy brown hair, purple blouse, olive skirt. Her hands rest in front in her lap, hidden from the rear view. The seated skirt fully covers her folded legs and shoes, so only the back of the skirt is visible below her waist. When the living room TV activity begins, she sits at the center of the carpet facing the screen. Finishing, walking, choosing another activity, or changing rooms restores her normal pose.

## Laptop on the living room sofa

`public/assets/caitlyn-laptop.png` is a transparent seated three-quarter pose generated from the directional character sheet, with the same outfit and an open laptop resting on her lap. Clicking the green sofa, its hint, or “Unwind with your laptop” walks Caitlyn over before showing this pose on the sofa. Finishing, movement, another activity, or a room change clears the laptop pose.

## Little dog companion

The dog automatically follows Caitlyn whenever she is in the living room. `app/living-dog.tsx` follows her with a small trailing distance, turning and trotting in either direction. When she sits to watch TV or use her laptop, the dog walks over and sits beside her using `public/assets/dog-sitting.png`. Clicking the dog gives it attention without starting a run. Its animation frame is cancelled when leaving the room. Reduced motion disables the bounce.

`public/assets/dog-awake.png` is the transparent right-facing puppy sprite generated from the room's sleeping black dog. `public/assets/living-room-empty-basket.png` removes the sleeping puppy; a clipped patch keeps the basket empty. The dog is displayed 30% larger than its initial companion version.

A clickable tennis ball in the basket, or the “Play with your dog” choice, starts a brief four-leg run across the living room at a faster pace. Caitlyn holds the ball while running; it returns to the basket when the run finishes. Movement, another activity, or room navigation cancels the queued route immediately.
