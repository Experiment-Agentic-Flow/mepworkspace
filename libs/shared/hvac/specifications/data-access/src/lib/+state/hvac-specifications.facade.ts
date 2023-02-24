import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import { initializeShop } from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) {
    console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsFacade:', 'constructor'); //TODO remove
  }

  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);
  shops$ = this.store.select(hvacSpecificationsQuery.getShops);

  initializeShop(companyName: string) {
    console.log(new Date().toLocaleTimeString(), 'HvacSpecificationsFacade:', 'initializeShop Before dispatch', companyName); //TODO remove

    this.store.dispatch(initializeShop({companyName}));
  }
}
