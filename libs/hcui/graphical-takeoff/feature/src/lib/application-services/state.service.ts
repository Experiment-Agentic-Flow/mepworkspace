import { Observable } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract isAnnotationGroupUpdated$: Observable<boolean>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currentAnnotationQuantities$;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract annotationGroups$: Observable<AnnotationGroup[]>;
  abstract featureDevAutomaticFittings$: Observable<boolean>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract isDevAddTakeoffSagaEnabled$: Observable<boolean>;
  abstract isAutoFittingsToggled$: Observable<boolean>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
  abstract userId$: Observable<string>;
  abstract cancelCurrentTakeoff();
  abstract createAnnotationGroup(payload: any);
  abstract clearSelectedLineItem();
  abstract resetCurrentTakeoff();
  abstract updateSelectedLineItemQuantity(quantity: number);
  abstract updateSelectedAssemblyQuantities(assemblyLength: number, assemblyCount: number);
}
