import { TimeTracking } from './time-tracking.model';

export interface TransitionStep extends TimeTracking {
  transitionStepId: string;
  transitionStepStatus: string;
}
