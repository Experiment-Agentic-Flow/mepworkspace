import {EstimateLineItem, ItemMeasureType} from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { WbsNode } from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  activated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  getSelectedEstimateLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedEstimateLineItem);
  selectedAssemblyItems$ = this.store.select(estimateTakeoffQuery.getSelectedEstimateLineItemChildren);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  setSelectedEstimateLineItem(item: EstimateLineItem, children?: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItem({ item, children }));
  }

  setSelectedEstimateLineItemMeasureType(measureType: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItemMeasureType({ measureType }));
  }

  resetSelectedEstimateLineItem() {
    this.store.dispatch(EstimateTakeoffActions.resetSelectedEstimateLineItem());
  }

  createEstimateLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createEstimateLineItem({ item }));
  }

  handleEstimateLineItemCreationWithWbs(item: EstimateLineItem, node: WbsNode) {
    this.store.dispatch(EstimateTakeoffActions.handleEstimateLineItemCreationWithWbs({ item: item, node: node }));
  }

  buildWbsMetadataForEstimateLineItemCreation(item: EstimateLineItem, node: WbsNode) {
    this.store.dispatch(EstimateTakeoffActions.buildWbsMetadataForEstimateLineItemCreation({ item: item, node: node }));
  }
}
