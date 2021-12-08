import { Match } from './match.model';

export interface ReviewResults {
  searchId: string;
  matches: Match[];
}
