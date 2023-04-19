import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

export abstract class TakeoffOrchestratorDataAccessStateServiceInterface {
  abstract featureDevRefactorTakeoff$: Observable<boolean>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedDrawing$: Observable<Drawing>;
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract activeTakeoff$:  Observable<ActiveTakeoff>;
  abstract isFittingGenerationEnabled$: Observable<boolean>;
  abstract selectedNodesExtended$: Observable<WbsNodeExtended[]>;
}
