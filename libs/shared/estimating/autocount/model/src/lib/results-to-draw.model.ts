import { Style } from '@hcworkspace/shared/styles/model';
import { MatchExtended } from './match-extended';

export interface ResultsToDraw {
  searchId: string;
  matches: MatchExtended[];
  style?: Style;
}
