import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

/**
 * `EstimateTakeoffApiService`
 * Implements the EstimateTakeoffApi interface that provides access to estimate takeoff related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffApiService implements EstimateTakeoffApi {
  readonly linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  readonly toggleTakeoff$: Observable<{ toggleTakeoff: boolean }>;
  readonly selectedItems$: Observable<EstimateLineItem[]>;
  readonly selectedTypical$: Observable<{ id: string; name: string }>;

  constructor(private estimateTakeoffFacade: EstimateTakeoffFacade) {
    this.linkAnnotation$ = this.estimateTakeoffFacade.linkAnnotation$;
    this.toggleTakeoff$ = this.estimateTakeoffFacade.toggleTakeoff$;
    this.selectedItems$ = this.estimateTakeoffFacade.selectedItems$;
    this.selectedTypical$ = this.estimateTakeoffFacade.selectedTypical$;
  }
  setDeselectedItems(items: EstimateLineItem[]): void {
    this.estimateTakeoffFacade.setDeselectedItems(items);
  }
}
