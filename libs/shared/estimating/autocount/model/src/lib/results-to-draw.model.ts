import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { MatchExtended } from './match-extended';

export interface ResultsToDraw {
  searchId: string;
  matches: MatchExtended[];
  addingMissedSymbols: boolean;
  style?: Style;
  layerId?: string;
  sourceName?: string;
  annotationDescription?: string;
}
