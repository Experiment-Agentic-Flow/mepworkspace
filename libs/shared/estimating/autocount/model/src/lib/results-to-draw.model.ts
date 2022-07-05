import { Style } from '@hcworkspace/data-models/estimate-models';
import { MatchExtended } from './match-extended';

export interface ResultsToDraw {
  searchId: string;
  matches: MatchExtended[];
  style?: Style;
}
