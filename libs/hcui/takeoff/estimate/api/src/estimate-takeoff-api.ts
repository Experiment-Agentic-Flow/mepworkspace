import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export abstract class EstimateTakeoffApi {
  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;

  abstract toggleTakeoff$: Observable<{ toggleTakeoff: boolean }>;
  abstract selectedItems$: Observable<EstimateLineItem[]>;
  abstract selectedTypical$: Observable<{ id: string; name: string }>;
  abstract setDeselectedItems(items: EstimateLineItem[]): void;
}
