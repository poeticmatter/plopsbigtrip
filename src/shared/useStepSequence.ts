import { useCallback, useState } from 'react';

export interface GameStep<Id extends string> {
  id: Id;
  /** Narration for the step; may contain {poop}, {Poop} and {name} tokens. */
  line: string;
}

export const FINISHED_LINE = 'You did it, {name}! You got a sticker!';

interface StepSequence<Id extends string> {
  step: GameStep<Id>;
  stepIndex: number;
  isFinished: boolean;
  /** Narration for whatever is on screen right now, including the finish screen. */
  currentLine: string;
  advance: () => void;
  restart: () => void;
}

/**
 * Walks a game through a fixed list of steps. The order never changes between plays,
 * because predictability lowers anxiety for autistic children.
 */
export function useStepSequence<Id extends string>(
  steps: readonly GameStep<Id>[],
  onFinish: () => void,
): StepSequence<Id> {
  const [stepIndex, setStepIndex] = useState(0);
  const isFinished = stepIndex >= steps.length;
  const step = steps[Math.min(stepIndex, steps.length - 1)];

  const advance = useCallback(() => {
    if (stepIndex >= steps.length) return;
    if (stepIndex === steps.length - 1) onFinish();
    setStepIndex(stepIndex + 1);
  }, [stepIndex, steps.length, onFinish]);

  const restart = useCallback(() => setStepIndex(0), []);

  return { step, stepIndex, isFinished, currentLine: isFinished ? FINISHED_LINE : step.line, advance, restart };
}
