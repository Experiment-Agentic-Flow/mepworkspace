import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export abstract class StateService {
  abstract activeDrawing$: Observable<Drawing>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract selectedEstimateId$: Observable<string>;

  abstract getWorkspacesByEstimateIdAndGroupTypes(estimateId: string, groupTypes: string[]);
}
