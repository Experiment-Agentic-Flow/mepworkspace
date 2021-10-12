import { ContentItemSize, EstimateLineItem, WbsNode, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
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
  isAssemblyDescriptionUniqueError$ = this.store.select(estimateTakeoffQuery.getIsAssemblyDescriptionUniqueError);
  isEstimateTakeoffActivated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isLineItemCreated$ = this.store.select(estimateTakeoffQuery.getIsLineItemCreated);
  isLineItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsLineItemDeleted);
  isLineItemError$ = this.store.select(estimateTakeoffQuery.getIsLineItemError);
  isLineItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantityUpdated);
  selectedLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedLineItem);
  availableLineItemSizes$ = this.store.select(estimateTakeoffQuery.getAvailableLineItemSizes);
  isLineItemDescriptionUniqueError$ = this.store.select(estimateTakeoffQuery.getIsLineItemDescriptionUniqueError);
  estimateItemToCreate$ = this.store.select(estimateTakeoffQuery.getEstimateItemToCreate);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  addAssemblyItem(assemblyItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.addAssemblyItem({ assemblyItem }));
  }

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

  updateSelectedLineItemDescription(description: string) {
    this.store.dispatch(EstimateTakeoffActions.updateSelectedLineItemDescription({ description: description }));
  }

  updateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantity({ itemId, quantity }));
  }

  updateSelectedLineItemQuantity(quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: quantity }));
  }

  setAvailableLineItemSizes(sizes: ContentItemSize[]) {
    this.store.dispatch(EstimateTakeoffActions.setAvailableLineItemSizes({ sizes }));
  }

  setSelectedLineItemSize(size: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItemSize({ size }));
  }

  setIsLineItemDescriptionUniqueError(isError: boolean) {
    this.store.dispatch(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError }));
  }

  updateAssemblyItem(assemblyItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.updateAssemblyItem({ assemblyItem }));
  }

  deleteAssemblyItem(assemblyItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.deleteAssemblyItem({ assemblyItem }));
  }

  saveLineItem(estimateItem: EstimateLineItem, node: WbsNode) {
    this.store.dispatch(EstimateTakeoffActions.saveLineItem({ estimateItem: estimateItem, node: node }));
  }

  setIsAssemblyDescriptionUniqueError(isError: boolean) {
    this.store.dispatch(EstimateTakeoffActions.setIsAssemblyDescriptionUniqueError({ isError }));
  }

  buildLineItem(estimateLineItem: EstimateLineItem, wbsNodes: WbsNodeExtended[]) {
    this.store.dispatch(EstimateTakeoffActions.buildLineItem({ estimateLineItem, wbsNodes }));
  }
}
