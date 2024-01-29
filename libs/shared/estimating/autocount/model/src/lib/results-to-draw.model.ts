import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { MatchExtended } from './match-extended';

export interface ResultsToDraw {
  searchId: string;
  matches: MatchExtended[];
  style?: Style;
  layerId?: string;
  sourceName?: string;
}
