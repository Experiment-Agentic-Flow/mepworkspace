import { SecondarySearchArea } from './secondary-search-area.model';

export interface PatternSearchArea {
  patternWidth: number;
  patternHeight: number;
  patternX: number;
  patternY: number;
  points?: { x: number; y: number }[];
  secondarySearchArea?: SecondarySearchArea;
  source?: any;
}
