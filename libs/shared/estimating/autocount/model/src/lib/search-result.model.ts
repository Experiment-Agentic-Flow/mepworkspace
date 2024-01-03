import { Match } from './match.model';

export interface SearchResult {
  searchId: string;
  userId: string;
  /** Url of the image the search was performed on. */
  url: string;
  name: string;
  workspaceName: string;
  isAbandoned: boolean;
  isDone: boolean;
  /** True if the search can be repeated on another drawing. */
  isRepeatable: boolean;
  startDate: string;
  confidence: number;
  delta: number;
  height: number;
  width: number;
  matches: Match[];
  rotations: number[];
  layerId?: string;
  styleId?: string;
  subSearches: SearchResult[];
  totalCounted: number;
  isAutomated: boolean;
}
