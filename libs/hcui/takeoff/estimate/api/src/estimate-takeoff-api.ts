import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Signal } from '@angular/core';

export abstract class EstimateTakeoffApi {
  abstract linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  
  abstract toggleTakeoff$: Observable<{ toggleTakeoff: boolean }>;
  abstract readonly isAssemblyReplaced: Signal<boolean>;
  abstract getSelectedItems(): EstimateLineItem[];
  abstract setSelectedItems(items: EstimateLineItem[]): void;
  abstract deleteSelectedItems(deleteItemIds: string[]): void;
  abstract isLineItemReplaced$: Observable<boolean>;
  abstract selectedLineItem$: Observable<EstimateLineItem>;
}
