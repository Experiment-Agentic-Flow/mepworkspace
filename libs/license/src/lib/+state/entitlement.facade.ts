import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { EntitlementState } from './entitlement.reducer';
import { entitlementQuery } from './entitlement.selectors';
import { LoadEntitlement, EntitlementSelected } from './entitlement.actions';

@Injectable({
  providedIn: 'root'
})
export class EntitlementFacade {
  loaded$ = this.store.select(entitlementQuery.getLoaded);
  allEntitlement$ = this.store.select(entitlementQuery.getAllEntitlement);
  selectedEntitlement$ = this.store.select(
    entitlementQuery.getSelectedEntitlement
  );

  constructor(private store: Store<{ entitlement: EntitlementState }>) {}

  loadAll(selectedCustomerId: string) {
    this.store.dispatch(new LoadEntitlement(selectedCustomerId));
  }

  selectEntitlement(entitlement: string) {
    this.store.dispatch(new EntitlementSelected(entitlement));
  }
}
