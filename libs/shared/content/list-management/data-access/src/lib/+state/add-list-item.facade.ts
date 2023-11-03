import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentListAction from './content-list-management.actions';

@Injectable()
export class AddListItemFacade {
  constructor(private store: Store) {}

  itemSelectedToAdd(itemProviderKey: string, itemId: string) {
    this.store.dispatch(ContentListAction.itemSelectedToAdd({ itemProvider: itemProviderKey, itemId }));
  }
}
