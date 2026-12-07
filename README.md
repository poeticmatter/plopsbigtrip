# Plop's Big Trip

A calm Android tablet game for young children, including autistic children, who feel anxious about pooping on the toilet.
Plop, a friendly poop, travels from the tummy, through the toilet and the pipes in the building, to the water
cleaning plant and back to the river. The child helps Plop at every stop.

## The five mini games

The journey map on the home screen shows five stops in trip order. A child can play them in any order.

| # | Game | What the child does | What it teaches |
|---|------|---------------------|-----------------|
| 1 | **Tummy Trip** | Picks a food, squishes the tummy, then drags the mush through the twisty intestine while it soaks up sparkles, says hi to Plop | Poop is leftovers the body no longer needs. Everybody makes poop. |
| 2 | **Toilet Time** | Follows an 11-step picture routine: pants down, step stool, sit, lean, breathe with a pinwheel (hold, let go), poop, wipe, stand up, pants up, flush, wash (rub to make foam) | The real routine, with a relaxing position and a predictable, child-started flush |
| 3 | **Pipe Slide** | Turns pipes in a house, apartments and a school so Plop can slide down | Where the flush goes. Every building, including school, works the same way. |
| 4 | **Cleaning Plant** | Drags a sock, toilet paper, a toy and a wet wipe into the bin or on down the toilet pipe, pushes an air pump to wake the sleepy tiny helpers, drags the helpers to gobble the dirt | Only poop, pee and paper go in the toilet. Water gets cleaned by tiny living helpers that need air. |
| 5 | **Back to the River** | Turns the valve wheel round and round to let clean water out, plays a pairs game with the river animals hiding under ripples, carries a watering can over Plop's plant food to grow flowers | The trip ends somewhere happy. Every poop in the toilet starts a new trip. |

Finishing a game earns a sticker (see the star button on the home screen).

## Design decisions grounded in expert guidance

| Guidance | Source | How the game applies it |
|----------|--------|-------------------------|
| Visual, step-by-step routine; same order every time; mark completed steps | National Autistic Society | Toilet Time's picture strip ticks off each step. Every game runs its steps in the same order every play. Only the river pairs game shuffles, because a fixed layout would be learned by heart and stop being a game. |
| Children who fear the flush: expose gradually; explain the noise | National Autistic Society | The child starts the flush. A spoken 3-2-1 countdown comes first. Plop explains the whoosh is water rushing. Grown-ups set the flush sound to off, soft or normal. Hand washing comes after the flush, the usual hygiene order, so hands are clean after touching the handle. |
| Count down before flushing | Raising Children Network | Countdown before every flush. |
| Use the child's name and consistent words | National Autistic Society | Grown-ups set the child's name and the family word ("poop" or "poo"). Narration uses both. |
| Feet supported, knees bent, relaxing to let poop out | NAS, ERIC | Step stool, knees up, lean forward, three slow breaths blown at a pinwheel. |
| Poop as something that has a happy place to go, with the child helping (story-based approach) | "Poo Goes to Pooland", Tamsin Black (NHS) | Plop wants to go to the toilet and on to the river. Plop is never destroyed: Plop becomes plant food that grows flowers, which avoids a sense of losing part of yourself. |
| Never shame; poop is natural | ERIC, Cleveland Clinic | Positive, matter-of-fact language. "Everybody makes poop." |
| Sensory sensitivity | NAS, ERIC | No timers, failure states or flashing. Slow animations. Soft synthesised sounds with gentle attacks. Narration slightly slower than normal. |
| Praise works differently for some autistic children | National Autistic Society | Calm reward screen with one sticker and two clear choices. No fanfare. |

The grown-ups area (press and hold the gear in the bottom-right corner for 2.5 seconds) has the settings, condensed
tips and full source links. Tips include checking for constipation with a doctor first, which every source stresses.

This game supports, but does not replace, advice from the child's doctor, nurse or occupational therapist.

### Sources

- National Autistic Society: Toileting, a guide for parents. https://www.autism.org.uk/advice-and-guidance/behaviour/toileting/parents
- ERIC, The Children's Bowel & Bladder Charity: Toileting support for autistic children. https://eric.org.uk/toileting-support-for-autistic-children/
- ERIC: Stool withholding. https://eric.org.uk/childrens-bowels/stool-withholding/
- ERIC: Toilet anxiety and toilet phobia. https://eric.org.uk/information/toilet-anxiety/
- Raising Children Network: Toilet training autistic children. https://raisingchildren.net.au/autism/health-wellbeing/toileting-hygiene/toilet-training-autism
- NHS CNTW: Poo Goes to Pooland. https://cntw.nhs.uk/resource-library/poo-goes-to-pooland
- Cleveland Clinic: What to do when your kid refuses to poop. https://health.clevelandclinic.org/what-should-you-do-when-your-kid-refuses-to-poop

## Development

React + TypeScript + Vite, wrapped for Android with Capacitor. All art is inline SVG on a 1600 × 1000 canvas.
All sounds are synthesised with Web Audio. Narration uses the device's text-to-speech.

```sh
npm install
npm test          # unit tests (settings, stickers, pipe puzzles, tube dragging, sorting, pairs game, text, colours)
npm run dev       # browser preview (landscape window)
```

### Android build

Needs JDK 21 and the Android SDK.

```sh
npm run android:sync                       # build web app and copy it into android/
cd android && ./gradlew assembleDebug      # APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Install on a tablet with `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`, or copy the APK to the
tablet and open it (allow installing from unknown sources). The app runs in landscape only, and narration needs a
text-to-speech voice installed on the tablet (Google Speech Services is standard).
