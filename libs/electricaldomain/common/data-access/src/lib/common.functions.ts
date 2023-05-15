import { Phase } from './common.models';

/**
 * Sort the array ignoring cases and taking into consideration numbers
 * @param Phase
 * @returns true if phase is of type three phase
 */
export const isThreePhase = (phase: Phase): boolean => {
    // Phase correspondence: SingleA -> 1, SingleB -> 2, SingleC -> 3, Three -> 4. Thus, if phase is 4 then it is three phase.
    return Phase[phase] === "Three";
  };