import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) {}

  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);
  shops$ = this.store.select(hvacSpecificationsQuery.getShops);
  metals$ = this.store.select(hvacSpecificationsQuery.getMetals);

  initializeShops(companyName: string) {
    this.store.dispatch(HvacSpecificationsActions.initializeShops(companyName));
  }
  loadMetals = (shopId: string) => this.store.dispatch(HvacSpecificationsActions.loadMetals({ shopId }));
}
