import { Match } from './match.model';

export interface MatchExtended extends Match {
  imgDataURL?: string;
  selected?: boolean;
}
