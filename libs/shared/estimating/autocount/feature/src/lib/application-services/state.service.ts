import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract activeDrawing$: Observable<Drawing>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract selectedEstimateId$: Observable<string>;
  abstract isIndustrySelectionEnabled$: Observable<boolean>;

  abstract getWorkspacesByEstimateId(estimateId: string): Observable<AnnotationGroup[]>;
}
