import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AutocountAICategory } from './autocount-ai-category';
import { Match } from './match.model';

export interface SearchResult {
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
  autoDetectionCategory?: AutocountAICategory | ScheduleCategory;
}
