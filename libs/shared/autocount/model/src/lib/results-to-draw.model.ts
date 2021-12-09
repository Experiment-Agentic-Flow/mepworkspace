import { Match } from './match.model';

export interface ResultsToDraw {
  searchId: string;
  matches: Match[];
  ignoreCounted: boolean;
}
