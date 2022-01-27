import { Match } from './match.model';

export interface MatchWithImage extends Match {
  imgDataURL?: string;
  selected?: boolean;
}
