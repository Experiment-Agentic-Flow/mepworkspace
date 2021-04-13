import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  activated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  selectedEstimateLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedEstimateLineItem);
  isEstimateItemCreated$ = this.store.select(estimateTakeoffQuery.getIsEstimateItemCreated);
  isEstimateItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsEstimateItemQuantityUpdated);
  isEstimateItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsEstimateItemDeleted);
  isEstimateItemError$ = this.store.select(estimateTakeoffQuery.getIsEstimateItemError);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) { }

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  setSelectedEstimateLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItem({ item }));
  }

  setSelectedEstimateLineItemMeasureType(measureType: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItemMeasureType({ measureType }));
  }

  clearSelectedEstimateLineItem() {
    this.store.dispatch(EstimateTakeoffActions.clearSelectedEstimateLineItem());
  }

  createEstimateLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createEstimateLineItem({ item }));
  }

  updateEstimateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateEstimateLineItemQuantity({ itemId, quantity }));
  }

  deleteEstimateLineItem(itemId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteEstimateLineItem({ itemId }));
  }

  takeoffQuantityChanged(quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.takeoffQuantityChanged({ quantity: quantity }));
  }
}
