import type { GameStep } from '../../shared/useStepSequence';

export type ToiletStepId =
  'pantsDown' | 'stool' | 'sit' | 'lean' | 'breathe' | 'plop' | 'wipe' | 'standUp' | 'pantsUp' | 'flush' | 'wash';

/**
 * Follows the visual toileting sequence recommended by the National Autistic Society.
 * Hand washing comes after the flush, so hands are clean after touching the handle.
 * Sitting with feet on a stool and knees up, then breathing out slowly, helps the body relax.
 */
export const TOILET_STEPS: readonly GameStep<ToiletStepId>[] = [
  { id: 'pantsDown', line: 'Time for the toilet. Pants down. Tap me!' },
  { id: 'stool', line: 'Put the step stool by the toilet. Tap the stool!' },
  { id: 'sit', line: 'Sit on the toilet. Feet on the stool, knees up high. Tap the toilet!' },
  { id: 'lean', line: 'Lean forward a little, hands on knees. Tap me!' },
  { id: 'breathe', line: 'Slow breaths help your tummy relax. Hold the pinwheel to breathe in. Let go to blow!' },
  { id: 'plop', line: '{Poop} comes out when it is ready. Tap my tummy!' },
  { id: 'wipe', line: 'Plop is in the water. Plop likes it there! Now wipe. Tap the paper!' },
  { id: 'standUp', line: 'All done. Stand up. Tap me!' },
  { id: 'pantsUp', line: 'Pants up. Tap me!' },
  { id: 'flush', line: 'Flush the toilet. Push the handle when you are ready.' },
  { id: 'wash', line: 'Last one! Wash your hands. Rub, rub, rub!' },
];

export const BREATHS_NEEDED = 3;
export const SOAP_BUBBLES_NEEDED = 8;

/** Spoken one per second before the flush, so the sound never comes as a surprise. */
export const FLUSH_COUNTDOWN = ['3', '2', '1'] as const;
export const FLUSH_LINE = 'Whoosh! That sound is just water rushing. Bye-bye, Plop! See you at the river!';
