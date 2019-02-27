import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SummaryPartialState, UpdatablePipingItemProperties } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadPipingItems, UpdatePipingItem } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';

@Injectable()
export class SummaryFacade {

  pipingItemsLoaded$ = this.store.select(summaryQuery.getPipingItemsLoaded);
  pipingItems$ = this.store.select(summaryQuery.getPipingItems);

  constructor(private store: Store<SummaryPartialState>) {}

  loadPipingItems() {
    this.store.dispatch(new LoadPipingItems());
  }

  updatePipingItem(id: string, update: { property: UpdatablePipingItemProperties, value }) {
    this.store.dispatch(new UpdatePipingItem({ id, property, value }));
  }

}
