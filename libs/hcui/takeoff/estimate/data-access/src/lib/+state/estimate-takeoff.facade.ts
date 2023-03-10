import { AssemblyType, ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  isAuditTrailLoaded$ = this.store.select(estimateTakeoffQuery.getIsAuditTrailLoaded);
  isLineItemCreated$ = this.store.select(estimateTakeoffQuery.getIsLineItemCreated);
  isLineItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsLineItemDeleted);
  isLineItemDuplicated$ = this.store.select(estimateTakeoffQuery.getIsLineItemDuplicated);
  isLineItemError$ = this.store.select(estimateTakeoffQuery.getIsLineItemError);
  isLineItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantityUpdated);
  isLineItemQuantitiesUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantitiesUpdated);
  selectedLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedLineItem);
  availableLineItemSizes$ = this.store.select(estimateTakeoffQuery.getAvailableLineItemSizes);
  isLineItemDescriptionUniqueError$ = this.store.select(estimateTakeoffQuery.getIsLineItemDescriptionUniqueError);
  estimateItemToCreate$ = this.store.select(estimateTakeoffQuery.getEstimateItemToCreate);
  isAutoFittingsToggled$ = this.store.select(estimateTakeoffQuery.getIsAutoFittingsToggled);
  isLineItemReplaced$ = this.store.select(estimateTakeoffQuery.getIsLineItemReplaced);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  createAssembly(assembly: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createAssembly({ assembly }));
  }

  clearSelectedLineItem() {
    this.store.dispatch(EstimateTakeoffActions.clearSelectedLineItem());
  }

  createLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createLineItem({ item }));
  }

  createLineItems(lineItems: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.createLineItems({ lineItems }));
  }

  deleteLineItem(itemId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItem({ itemId }));
  }

  deleteLineItemsByAnnotationGroup(itemIds: string[], fittingId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds, fittingId }));
  }

  deleteLineItemsByAnnotations(itemIds: string[], annotationDetails: any) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItemsByAnnotations({ itemIds, annotationDetails }));
  }

  duplicateAssembly(assembly: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.duplicateAssembly({ assembly }));
  }

  duplicateEstimateLineItem(lineItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem }));
  }

  setSelectedLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItem({ item }));
  }

  setSelectedLineItemMeasureType(measureType: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItemMeasureType({ measureType }));
  }

  updateSelectedLineItemDescription(description: string) {
    this.store.dispatch(EstimateTakeoffActions.updateSelectedLineItemDescription({ description: description }));
  }

  updateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantity({ itemId, quantity }));
  }

  updateLineItemQuantities(itemId: string, count: number, length: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantities({ itemId, count, length }));
  }

  updateSelectedLineItemQuantity(quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: quantity }));
  }

  updateSelectedAssemblyQuantities(length: number, count: number) {
    this.store.dispatch(
      EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: length, assemblyCount: count })
    );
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

  generateAutoFittingsWithLineItems(estimateLineItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.generateAutoFittingsWithLineItems({ estimateLineItem }));
  }

  resetIsAuditTrailLoaded() {
    this.store.dispatch(EstimateTakeoffActions.resetIsAuditTrailLoaded());
  }

  setIsAutoFittingsToggled(isAutoFittingsToggled: boolean) {
    this.store.dispatch(EstimateTakeoffActions.setIsAutoFittingsToggled({ isAutoFittingsToggled }));
  }

  addAssemblyComponentItem(updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType }) {
    this.store.dispatch(EstimateTakeoffActions.addAssemblyComponentItem({ updates }));
  }

  deleteAssemblyComponentItem(updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType }) {
    this.store.dispatch(EstimateTakeoffActions.deleteAssemblyComponentItem({ updates }));
  }

  updateAssemblyComponentItem(updates: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType }) {
    this.store.dispatch(EstimateTakeoffActions.updateAssemblyComponentItem({ updates }));
  }

  initializeStateForSagaTakeoff() {
    this.store.dispatch(EstimateTakeoffActions.initializeStateForSagaTakeoff());
  }

  retryStateForSagaTakeoff() {
    this.store.dispatch(EstimateTakeoffActions.retryStateForSagaTakeoff());
  }

  replaceEstimateLineItem(
    estimateId: string,
    itemToReplace: EstimateLineItem,
    selectedLineItem: EstimateLineItem,
    isReplaceAllEnabled: boolean
  ) {
    this.store.dispatch(
      EstimateTakeoffActions.replaceEstimateLineItem({
        estimateId,
        itemToReplace,
        selectedLineItem,
        isReplaceAllEnabled,
      })
    );
  }
}
