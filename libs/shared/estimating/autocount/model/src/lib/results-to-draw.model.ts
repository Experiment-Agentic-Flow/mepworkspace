import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { MatchExtended } from './match-extended';

export interface ResultsToDraw {
  searchId: string;
  matches: MatchExtended[];
  style?: Style;
  layer?: LayerNode;
}
