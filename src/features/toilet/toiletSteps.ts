import type { GameStep } from '../../shared/useStepSequence';

export type ToiletStepId =
  'pantsDown' | 'stool' | 'sit' | 'lean' | 'bubbles' | 'plop' | 'wipe' | 'pantsUp' | 'wash' | 'flush';

/**
 * Follows the visual toileting sequence recommended by the National Autistic Society,
 * with flushing moved to the very end (after hand washing) for children who fear the flush.
 * Sitting with feet on a stool and knees up, then blowing gently, helps the body relax.
 */
export const TOILET_STEPS: readonly GameStep<ToiletStepId>[] = [
  { id: 'pantsDown', line: 'Time for the toilet. Pants down. Tap me!' },
  { id: 'stool', line: 'Put the step stool by the toilet. Tap the stool!' },
  { id: 'sit', line: 'Sit on the toilet. Feet on the stool, knees up high. Tap the toilet!' },
  { id: 'lean', line: 'Lean forward a little, hands on knees. Tap me!' },
  { id: 'bubbles', line: 'Blow slow bubbles. Your tummy can relax. Tap to blow!' },
  { id: 'plop', line: '{Poop} comes out when it is ready. Tap my tummy!' },
  { id: 'wipe', line: 'Plop is in the water. Plop likes it there! Now wipe. Tap the paper!' },
  { id: 'pantsUp', line: 'Stand up, pants up. Tap me!' },
  { id: 'wash', line: 'Wash your hands. Scrub, scrub, scrub! Tap the sink!' },
  { id: 'flush', line: 'Last one! Push the handle when you are ready.' },
];

export const BUBBLES_NEEDED = 5;
export const SCRUBS_NEEDED = 3;

/** Spoken one per second before the flush, so the sound never comes as a surprise. */
export const FLUSH_COUNTDOWN = ['3', '2', '1'] as const;
export const FLUSH_LINE = 'Whoosh! That sound is just water rushing. Bye-bye, Plop! See you at the river!';
