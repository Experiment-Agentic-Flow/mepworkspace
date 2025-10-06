import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class PrimaryDrawingStateService {
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimateId$: Observable<string>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
}
