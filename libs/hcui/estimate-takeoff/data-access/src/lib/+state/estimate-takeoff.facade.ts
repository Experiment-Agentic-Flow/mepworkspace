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
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  isEstimateTakeoffActivated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isLineItemCreated$ = this.store.select(estimateTakeoffQuery.getIsLineItemCreated);
  isLineItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsLineItemDeleted);
  isLineItemError$ = this.store.select(estimateTakeoffQuery.getIsLineItemError);
  isLineItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantityUpdated);
  selectedLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedLineItem);
  totalLabor$ = this.store.select(estimateTakeoffQuery.getTotalLabor);
  totalPrice$ = this.store.select(estimateTakeoffQuery.getTotalPrice);
  drawingBreakdowns$ = this.store.select(estimateTakeoffQuery.getDrawingBreakdowns);
  wbsBreakdowns$ = this.store.select(estimateTakeoffQuery.getWbsBreakdowns);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) { }

  clearSelectedLineItem() {
    this.store.dispatch(EstimateTakeoffActions.clearSelectedLineItem());
  }

  createLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createLineItem({ item }));
  }

  deleteLineItem(itemId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItem({ itemId }));
  }

  setSelectedLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItem({ item }));
  }

  setSelectedLineItemMeasureType(measureType: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItemMeasureType({ measureType }));
  }

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  updateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantity({ itemId, quantity }));
  }

  updateSelectedLineItemQuantity(quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: quantity }));
  }

  loadTotalLaborFromEstimateLineItem(selectedEstimateId: string) {
    this.store.dispatch(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItem({ selectedEstimateId: selectedEstimateId }));
  }

  loadLaborDetailFromEstimateLineItem(selectedEstimateId: string) {
    this.store.dispatch(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItem({ selectedEstimateId: selectedEstimateId }));
  }

  loadTotalPriceFromEstimateLineItem(selectedEstimateId: string) {
    this.store.dispatch(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItem({ selectedEstimateId: selectedEstimateId }));
  }
}
