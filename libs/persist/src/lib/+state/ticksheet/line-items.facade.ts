import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { LineItemsState } from './line-items.reducer';
import { lineItemsQuery } from './line-items.selectors';
import { LoadLineItems, SetSelectedCustomer } from './line-items.actions';

@Injectable({
  providedIn: 'root'
})

export class LineItemsFacade {
  loaded$ = this.store.select(lineItemsQuery.getLoaded);
  allLineItems$ = this.store.select(lineItemsQuery.getAllLineItems);
  selectedLineItems$ = this.store.select(lineItemsQuery.getSelectedLineItems);


  selectedCustomer$ = this.store.select(lineItemsQuery.getCustomerName);

  constructor(private store: Store<{ lineItems: LineItemsState }>) {}

  loadAll() {
    this.store.dispatch(new LoadLineItems());
  }

  setCustomer(customerName: string) {
    this.store.dispatch(new SetSelectedCustomer(customerName) );
}

}
