import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import { initializeShop, loadMetals } from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) {}

  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);
  metals$ = this.store.select(hvacSpecificationsQuery.getMetals);

  initializeShop(shopName: string) {
    this.store.dispatch(initializeShop({shopName}));
  }

  loadMetals = (shopId: string) => this.store.dispatch(loadMetals({ shopId }));
}
