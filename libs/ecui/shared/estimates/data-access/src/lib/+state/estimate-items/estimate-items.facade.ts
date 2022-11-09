import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import { estimateItemsQuery } from './estimate-items.selectors';
import { AddEstimateItem, SelectEstimateItems, ClearEstimateItemsState, DeleteEstimateItem, EstimateItemDeleteRequest, UpdateEstimateItem, SelectEstimateItem, EmptyEstimateItemSelected } from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

@Injectable()
export class EstimateItemsFacade {
  selectedEstimateItems$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItems));
  error$ = this.store.pipe(select(estimateItemsQuery.getError));
  selectedEstimateItem$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItem));
  emptyEstimateItemSelected$ = this.store.pipe(select(estimateItemsQuery.isEmptyEstimateItemSelected));
  constructor(private store: Store<EstimateItemsPartialState>) { }

  addEstimateItem(estimateItem: MEPAuditViewEstimateItemDto) {
    this.store.dispatch(new AddEstimateItem(estimateItem));
  }

  selectEstimateItems(id: string) {
    this.store.dispatch(new SelectEstimateItems(id));
  }

  clearEstimateItemsState() {
    this.store.dispatch(new ClearEstimateItemsState());
  }

  deleteEstimateItem(itemId: string, estimateId: string) {
    const request: EstimateItemDeleteRequest = {
      itemId: itemId,
      estimateId: estimateId
    };
    this.store.dispatch(new DeleteEstimateItem(request));
  }

  // The bonus stuff
  updateEstimateItem(id: string, patch: JsonPatch){
    this.store.dispatch(new UpdateEstimateItem(id, patch));
  }

  selectEstimateItem(estimateItem: EstimateItem) {
    this.store.dispatch(new SelectEstimateItem(estimateItem));
  }

  isEmptyEstimateItemSelected(isEmpty: boolean) {
    this.store.dispatch(new EmptyEstimateItemSelected(isEmpty));
  }
}
