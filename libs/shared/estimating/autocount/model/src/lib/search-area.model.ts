import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { SecondarySearchArea } from './secondary-search-area.model';

export interface PatternSearchArea {
  patternWidth: number;
  patternHeight: number;
  /**
   * Represents the X coord of the center point of the area.
   *
   * Values are relative to the bottom-left corner of the page (0,0);
   * negative values are to the left of the page (outside the page, therefore invalid).
   */
  patternX: number;
  /**
   * Represents the Y coord of the center point of the area.
   *
   * Values are relative to the bottom-left corner of the page (0,0);
   * negative values are below the page (outside the page, therefore invalid).
   */
  patternY: number;
  points?: { x: number; y: number }[];
  secondarySearchArea?: SecondarySearchArea;
  source?: any;
}

export const PATTERN_IMAGE_DPI = PNG_CONVERSION_DPI;
