import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract currentAnnotation$: Observable<AnnotationGroup>;
  abstract currentLineItemQuantity$: Observable<number>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract selectedDrawing$: any;
  abstract selectedEstimateId$: Observable<string>;
  abstract cancelCurrentTakeoff();
  abstract createAnnotationGroup(payload: any);
  abstract clearSelectedLineItem();
  abstract resetCurrentTakeoff();
  abstract toggleAddTakeoffItemSlider(value: boolean);
  abstract updateSelectedLineItemQuantity(quantity: number);
}
