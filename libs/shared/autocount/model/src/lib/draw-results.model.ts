import { Match } from './match.model';

export interface DrawResults {
  searchId: string;
  matches: Match[];
  ignoreCounted: boolean;
}
