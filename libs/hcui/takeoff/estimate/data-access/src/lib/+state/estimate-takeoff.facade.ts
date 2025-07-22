import { Injectable } from '@angular/core';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';
import * as EstimateTakeoffBroadcastActions from './estimate-takeoff-broadcast.actions';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { WbsUpdate } from '@hcworkspace/hcui/wbs/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  isLineItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantityUpdated);
  isLineItemsQuantitiesUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemsQuantitiesUpdated);
  isAuditTrailLoaded$ = this.store.select(estimateTakeoffQuery.getIsAuditTrailLoaded);
  isLineItemCreated$ = this.store.select(estimateTakeoffQuery.getIsLineItemCreated);
  isLineItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsLineItemDeleted);
  isLineItemDuplicated$ = this.store.select(estimateTakeoffQuery.getIsDuplicatedSuccessfully);
  isDuplicatedSuccessfully = this.store.selectSignal(estimateTakeoffQuery.getIsDuplicatedSuccessfully);
  isWbsUpdatedSuccessfully = this.store.selectSignal(estimateTakeoffQuery.getIsWbsUpdatedSuccessfully);
  isLineItemError = this.store.selectSignal(estimateTakeoffQuery.getIsLineItemError);
  isLineItemError$ = this.store.select(estimateTakeoffQuery.getIsLineItemError);
  auditTrailExpandedRowDetails$ = this.store.select(estimateTakeoffQuery.getAuditTrailExpandedRowDetails);

  selectedLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedLineItem);
  isLineItemReplaced$ = this.store.select(estimateTakeoffQuery.getIsLineItemReplaced);
  editAssemblySuccess$: Observable<void>;
  linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  toggleTakeoff$: Observable<{ toggleTakeoff: boolean }> = this.actions$.pipe(
    ofType(EstimateTakeoffActions.toggleTakeoff)
  );

  // TO DO:
  // After TruEst_DEV_ScaleChange is deleted, the broadcastRefreshAuditTrailGrid$ and broadcastRefreshDetailedAuditTrailGrid$ observables needs to be removed.
  broadcastRefreshAuditTrailGrid$: Observable<void>;
  broadcastRefreshDetailedAuditTrailGrid$: Observable<{
    success: boolean;
    drawingId: string;
  }>;

  constructor(
    private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>,
    private actions$: Actions
  ) {
    this.editAssemblySuccess$ = this.actions$.pipe(ofType(EstimateTakeoffActions.editAssemblySuccess));
    this.linkAnnotation$ = this.actions$.pipe(ofType(EstimateTakeoffActions.linkAnnotation));

    // TO DO:
    // After TruEst_DEV_ScaleChange is deleted, the broadcastRefreshAuditTrailGrid$ and broadcastRefreshDetailedAuditTrailGrid$ observables needs to be removed.
    this.broadcastRefreshAuditTrailGrid$ = this.actions$.pipe(
      ofType(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid)
    );
    this.broadcastRefreshDetailedAuditTrailGrid$ = this.actions$.pipe(
      ofType(EstimateTakeoffBroadcastActions.broadcastRefreshDetailedAuditTrailGrid),
      map((action) => ({ success: true, drawingId: action.drawingId }))
    );
  }

  clearSelectedLineItem() {
    this.store.dispatch(EstimateTakeoffActions.clearSelectedLineItem());
  }

  deleteLineItem(itemId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItem({ itemId }));
  }

  deleteLineItemsByAnnotationGroup(itemIds: string[], fittingId: string) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds, fittingId }));
  }

  deleteLineItemsByAnnotations(itemIds: string[], annotationDetails: any[]) {
    this.store.dispatch(EstimateTakeoffActions.deleteLineItemsByAnnotations({ itemIds, annotationDetails }));
  }

  duplicateEstimateLineItems(estimateId: string, lineItems: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.duplicateEstimateLineItems({ estimateId, lineItems }));
  }

  resetIsDuplicatedSuccessfully() {
    this.store.dispatch(EstimateTakeoffActions.resetIsDuplicatedSuccessfully());
  }

  setSelectedLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItem({ item }));
  }

  updateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantity({ itemId, quantity }));
  }

  updateLineItemsQuantities(estimateLineItemsDataBatch : { itemId: string, count: number, length: number}[]) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemsQuantities({ estimateLineItemsDataBatch }));
  }

  setAvailableLineItemSizes(sizes: ContentItemSize[]) {
    this.store.dispatch(EstimateTakeoffActions.setAvailableLineItemSizes({ sizes }));
  }

  setSelectedLineItemSize(size: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItemSize({ size }));
  }

  getAssemblyLineItemsDetails(estimateId: string, assemblyLineItemId: string) {
    this.store.dispatch(EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId, assemblyLineItemId }));
  }

  getTypicalLineItemsDetails(estimateId: string, typicalLineItemId: string) {
    this.store.dispatch(EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId, typicalLineItemId }));
  }

  auditTrailRowUpdated(lineItemId: string) {
    this.store.dispatch(EstimateTakeoffActions.auditTrailRowUpdated({ lineItemId }));
  }

  clearAuditTrailExpandedRowDetails() {
    this.store.dispatch(EstimateTakeoffActions.clearAuditTrailExpandedRowDetails());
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

  linkAnnotation(selectedLineItemId: string, itemDescription: string, lineItemType: AnnotationGroupType) {
    this.store.dispatch(
      EstimateTakeoffActions.linkAnnotation({
        selectedLineItemId,
        itemDescription,
        lineItemType,
      })
    );
  }

  loadTypicalItemsDialog(selectedItems: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems: selectedItems }));
  }

  updateEstimateLineItemsWbs(wbsUpdateRequest: WbsUpdate) {
    this.store.dispatch(EstimateTakeoffActions.updateEstimateLineItemsWbs({ wbsUpdateRequest }));
  }

  resetIsUpdatedWbsSuccessfully() {
    this.store.dispatch(EstimateTakeoffActions.resetIsUpdatedWbsSuccessfully());
  }
}
