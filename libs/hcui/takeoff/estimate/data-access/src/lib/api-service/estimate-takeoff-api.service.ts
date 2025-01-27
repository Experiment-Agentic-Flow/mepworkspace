import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimateTakeoffApi } from '@hcworkspace/takeoff/estimate/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';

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
  readonly itemsLoaded$: Observable<void>;
  readonly toggleTakeoff$: Observable<{ toggleTakeoff: boolean }>;

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private selectedItemsSignalService: SelectedItemsSignalService
  ) {
    this.linkAnnotation$ = this.estimateTakeoffFacade.linkAnnotation$;
    this.itemsLoaded$ = this.estimateTakeoffFacade.itemsLoaded$;
    this.toggleTakeoff$ = this.estimateTakeoffFacade.toggleTakeoff$;
  }

  getSelectedItems(): EstimateLineItem[] {
    return this.selectedItemsSignalService.getSelectedItems();
  }

  setSelectedItems(items: EstimateLineItem[]): void {
    this.selectedItemsSignalService.setSelectedItems(items);
  }

  deleteSelectedItems(deleteItemIds: string[]): void {
    this.selectedItemsSignalService.deleteSelectedItems(deleteItemIds);
  }
}
