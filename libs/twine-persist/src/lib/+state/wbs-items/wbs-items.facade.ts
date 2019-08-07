import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { WbsItemsPartialState } from './wbs-items.reducer';
import { wbsItemsQuery } from './wbs-items.selectors';
import { LoadWbsItems, CreateWbsItem, WbsItemDelete } from './wbs-items.actions';
import { WbsDto } from 'apps/twineui/src/app/dto/wbs';

@Injectable()
export class WbsItemsFacade {
  loaded$ = this.store.pipe(select(wbsItemsQuery.getLoaded));
  allWbsItems$ = this.store.pipe(select(wbsItemsQuery.getAllWbsItems));
  selectedWbsItems$ = this.store.pipe(select(wbsItemsQuery.getSelectedWbsItems));
  createdId$ = this.store.pipe(select(wbsItemsQuery.getCreatedId));

  constructor(private store: Store<WbsItemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadWbsItems());
  }

  createWbsItem(wbsItem: WbsDto) {
    this.store.dispatch(new CreateWbsItem(wbsItem));
  }

  deleteWbsItem(id: string) {
    this.store.dispatch(new WbsItemDelete(id));
  }
}
