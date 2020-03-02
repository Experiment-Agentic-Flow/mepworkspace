import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ItemManagerPartialState } from './item-manager.reducer';
import { itemManagerQuery } from './item-manager.selectors';
import * as ItemManagerActions from './item-manager.actions';

@Injectable()
export class ItemManagerFacade {

  managedItems$ = this.store.pipe(select(itemManagerQuery.getManagedItems));
  managedItemsLoaded$ = this.store.pipe(select(itemManagerQuery.getLoaded));

  constructor(private store: Store<ItemManagerPartialState>) {}

  loadAll() {
    this.store.dispatch(ItemManagerActions.loadManagedItems());
  }
}
