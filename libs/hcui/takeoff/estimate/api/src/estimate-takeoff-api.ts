import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

export abstract class EstimateTakeoffApi {
  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;

  abstract itemsLoaded$: Observable<void>;

  abstract toggleTakeoff$: Observable<{ toggleTakeoff: boolean }>;
  abstract getSelectedItems(): EstimateLineItem[];
  abstract setSelectedItems(items: EstimateLineItem[]): void;
  abstract deleteSelectedItems(deleteItemIds: string[]): void;
}
