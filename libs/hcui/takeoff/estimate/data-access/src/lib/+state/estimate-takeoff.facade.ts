import { Injectable } from '@angular/core';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { WbsUpdate } from '@hcworkspace/hcui/wbs/model';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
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
  isAssemblyReplaced = this.store.selectSignal(estimateTakeoffQuery.getIsAssemblyReplaced);
  isAssemblyReplaced$ = this.store.select(estimateTakeoffQuery.getIsAssemblyReplaced);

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

  constructor(
    private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>,
    private actions$: Actions
  ) {
    this.editAssemblySuccess$ = this.actions$.pipe(ofType(EstimateTakeoffActions.editAssemblySuccess));
    this.linkAnnotation$ = this.actions$.pipe(ofType(EstimateTakeoffActions.linkAnnotation));
  }

  clearSelectedLineItem() {
    this.store.dispatch(EstimateTakeoffActions.clearSelectedLineItem());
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

  updateLineItemsQuantities(quantityUpdates: { itemId: string; count: number; length: number }[]) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemsQuantities({ quantityUpdates: quantityUpdates }));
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

  replaceAssembly(
    estimateId: string,
    assemblyToReplace: EstimateLineItem,
    selectedReplacementAssembly: EstimateLineItem,
    isReplaceAllEnabled: boolean
  ) {
    this.store.dispatch(
      EstimateTakeoffActions.replaceAssembly({
        estimateId,
        assemblyToReplace,
        selectedReplacementAssembly,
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
