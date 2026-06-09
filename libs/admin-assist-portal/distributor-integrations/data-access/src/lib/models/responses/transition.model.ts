import { TimeTracking } from "./time-tracking.model";
import { TransitionStep } from "./transition-step.model";

export interface Transition extends TimeTracking {
  transitionId: string;
  transitionStatus: string;
  transitionSteps: Array<TransitionStep>;
}