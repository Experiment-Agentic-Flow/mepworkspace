import { MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract canvasSettings$: Observable<CanvasSettings>;

  abstract updateSelectedMatches(matchSelections: MatchSelection[]);
  abstract canDeleteLinkedAnnotations();
}