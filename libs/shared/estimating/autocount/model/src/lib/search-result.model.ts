import { Match } from './match.model';
import { PatternSymbolCategory } from './pattern-symbol-category';

export interface SearchResult {
  centerX: number;
  centerY: number;
  confidence: number;
  delta: number;
  height: number;
  isAbandoned: boolean;
  isAutomated: boolean;
  isAutoScheduleDetection: boolean;
  isDone: boolean;
  /** True if the search can be repeated on another drawing. */
  isRepeatable: boolean;
  layerId?: string;
  matches: Match[];
  name: string;
  rotations: number[];
  searchId: string;
  startDate: string;
  styleId?: string;
  subSearches: SearchResult[];
  totalCounted: number;
  /** Url of the image the search was performed on. */
  url: string;
  userId: string;
  width: number;
  workspaceName: string;
  /** falsy if uncategorized or if sub-search */
  category?: PatternSymbolCategory;
  linkedItemId?: string;  
}
