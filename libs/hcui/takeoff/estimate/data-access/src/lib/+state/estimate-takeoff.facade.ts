import { Injectable } from '@angular/core';
import { ContentItemSize } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as EstimateTakeoffBroadcastActions from './estimate-takeoff-broadcast.actions';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { Actions, ofType } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  isLineItemQuantityUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantityUpdated);
  isLineItemQuantitiesUpdated$ = this.store.select(estimateTakeoffQuery.getIsLineItemQuantitiesUpdated);
  isAuditTrailLoaded$ = this.store.select(estimateTakeoffQuery.getIsAuditTrailLoaded);
  isLineItemCreated$ = this.store.select(estimateTakeoffQuery.getIsLineItemCreated);
  isLineItemDeleted$ = this.store.select(estimateTakeoffQuery.getIsLineItemDeleted);
  isLineItemDuplicated$ = this.store.select(estimateTakeoffQuery.getIsLineItemDuplicated);
  isLineItemError$ = this.store.select(estimateTakeoffQuery.getIsLineItemError);

  selectedLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedLineItem);
  isLineItemReplaced$ = this.store.select(estimateTakeoffQuery.getIsLineItemReplaced);
  editAssemblySuccess$: Observable<void>;
  linkAnnotation$: Observable<{
    selectedLineItemId: string;
    itemDescription: string;
    lineItemType: AnnotationGroupType;
  }>;
  broadcastRefreshAuditTrailGrid$: Observable<void>;
  toggleTakeoff$: Observable<{ toggleTakeoff: boolean }> = this.actions$.pipe(
    ofType(EstimateTakeoffActions.toggleTakeoff)
  );
  selectedItems$ = this.store.select(estimateTakeoffQuery.getSelectedItems);
  selectedTypical$ = this.store.select(estimateTakeoffQuery.getSelectedTypical);
  deselectedItems$ = this.store.select(estimateTakeoffQuery.getDeselectedItems);

  constructor(
    private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>,
    private actions$: Actions
  ) {
    this.editAssemblySuccess$ = this.actions$.pipe(ofType(EstimateTakeoffActions.editAssemblySuccess));
    this.linkAnnotation$ = this.actions$.pipe(ofType(EstimateTakeoffActions.linkAnnotation));
    this.broadcastRefreshAuditTrailGrid$ = this.actions$.pipe(
      ofType(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid)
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

  updateLineItemQuantity(itemId: string, quantity: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantity({ itemId, quantity }));
  }

  updateLineItemQuantities(itemId: string, count: number, length: number) {
    this.store.dispatch(EstimateTakeoffActions.updateLineItemQuantities({ itemId, count, length }));
  }

  setAvailableLineItemSizes(sizes: ContentItemSize[]) {
    this.store.dispatch(EstimateTakeoffActions.setAvailableLineItemSizes({ sizes }));
  }

  setSelectedLineItemSize(size: string) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedLineItemSize({ size }));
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

  setSelectedItems(items: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedItems({ items }));
  }

  setSelectedTypical(typical: { id: string; name: string }) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedTypical({ selectedTypical: typical }));
  }

  setDeselectedItems(items: EstimateLineItem[]) {
    this.store.dispatch(EstimateTakeoffActions.setDeselectedItems({ items }));
  }
}
