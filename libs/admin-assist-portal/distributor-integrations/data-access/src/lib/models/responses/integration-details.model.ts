import { Integration } from './integration.model';
import { Transition } from './transition.model';
import { Comment } from './comment.model';

export interface IntegrationDetails extends Integration {
  lastAction: string;
  lastActionBy: string;
  lastActionDateTimeUtc: string;
  createdDateTimeUtc: string;
  isPending: boolean;
  isPaused: boolean;
  pausedStartedAtDateTimeUtc: string;
  totalPausedTimeSec: number;
  transitions: Array<Transition>;
  comments: Array<Comment>;
}
