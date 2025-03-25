import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimateItemsPartialState } from './estimate-items.reducer';
import { estimateItemsQuery } from './estimate-items.selectors';
import { SelectEstimateItems, ClearEstimateItemsState, EstimateItemDeleteRequest, SelectEstimateItem } from './estimate-items.actions';
import { MEPAuditViewEstimateItemDto } from '../../models/dto/estimate-item';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';

@Injectable()
export class EstimateItemsFacade {
  selectedEstimateItems$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItems));
  error$ = this.store.pipe(select(estimateItemsQuery.getError));
  selectedEstimateItem$ = this.store.pipe(select(estimateItemsQuery.getSelectedEstimateItem));

  constructor(private store: Store<EstimateItemsPartialState>) { }

  selectEstimateItems(id: string) {
    this.store.dispatch(new SelectEstimateItems(id));
  }

  clearEstimateItemsState() {
    this.store.dispatch(new ClearEstimateItemsState());
  }

  selectEstimateItem(estimateItem: EstimateItem) {
    this.store.dispatch(new SelectEstimateItem(estimateItem));
  }
}
