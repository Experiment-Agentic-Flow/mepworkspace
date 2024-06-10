import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class PrimaryDrawingStateService {
  abstract isPrimaryDrawingDetachable$: Observable<boolean>;  
  abstract selectedAnnotationGroup$: Observable<AnnotationGroup>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract selectedEstimateId$: Observable<string>;
  abstract isDeleteTakeoffSuccessfully$: Observable<boolean>;
  abstract deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentAnnotationLinkedQty$: Observable<Quantities>;
  abstract createTakeoffHubConnection(estimateId: string, userId: string);
  abstract disconnectTakeoffHub(estimateId: string, userId: string);
  abstract userId$: Observable<string>;  
}
