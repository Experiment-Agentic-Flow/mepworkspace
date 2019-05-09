import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CostLibraryItemsPartialState } from './cost-library-items.reducer';
import { costLibraryItemsQuery } from './cost-library-items.selectors';
import { LoadCostLibraryItems } from './cost-library-items.actions';

@Injectable()
export class CostLibraryItemsFacade {
  loaded$ = this.store.pipe(select(costLibraryItemsQuery.getLoaded));
  allCostLibraryItems$ = this.store.pipe(select(costLibraryItemsQuery.getAllCostLibraryItems));
  selectedCostLibraryItems$ = this.store.pipe(select(costLibraryItemsQuery.getSelectedCostLibraryItems));

  constructor(private store: Store<CostLibraryItemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCostLibraryItems());
  }
}
