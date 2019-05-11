import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { CostLibraryItemsPartialState } from './cost-library-items.reducer';
import { costLibraryItemsQuery } from './cost-library-items.selectors';
import { LoadCostLibraryItems, CreateCostLibraryItem, DeleteCostLibraryItem, UpdateCostLibraryItem } from './cost-library-items.actions';
import { ItemDto } from 'apps/twineui/src/app/dto/item';

@Injectable()
export class CostLibraryItemsFacade {
  loaded$ = this.store.pipe(select(costLibraryItemsQuery.getLoaded));
  allCostLibraryItems$ = this.store.pipe(select(costLibraryItemsQuery.getAllCostLibraryItems));
  selectedCostLibraryItems$ = this.store.pipe(select(costLibraryItemsQuery.getSelectedCostLibraryItems));
  createdId$ = this.store.pipe(select(costLibraryItemsQuery.getCreatedId));

  constructor(private store: Store<CostLibraryItemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadCostLibraryItems());
  }

  createCostLibraryItem(costLibraryItem: ItemDto) {
    this.store.dispatch(new CreateCostLibraryItem(costLibraryItem));
  }

  deleteCostLibraryItem(id: string){
    this.store.dispatch(new DeleteCostLibraryItem(id))
  }

  updateCostLibrary(values: {[key: string]: any}){
    this.store.dispatch(new UpdateCostLibraryItem(values));
  }
  
}
