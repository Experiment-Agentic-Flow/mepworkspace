import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract isAnnotationGroupUpdated$: Observable<boolean>;
  abstract isAnnotationGroupDeleted$: Observable<boolean>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract currentAnnotationQuantities$;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract featureLengthCountAssemblies$: Observable<boolean>;
  abstract featureDevAutomaticFittings$: Observable<boolean>;
  abstract featureAutomaticFittings$: Observable<boolean>;
  abstract enableCraftTableAssembly$: Observable<boolean>;
  abstract isAssembliesTakeoffEnabled$: Observable<boolean>;
  abstract cancelCurrentTakeoff();
  abstract createAnnotationGroup(payload: any);
  abstract clearSelectedLineItem();
  abstract resetCurrentTakeoff();
  abstract updateSelectedLineItemQuantity(quantity: number);
  abstract updateSelectedAssemblyQuantities(assemblyLength: number, assemblyCount: number);
}
