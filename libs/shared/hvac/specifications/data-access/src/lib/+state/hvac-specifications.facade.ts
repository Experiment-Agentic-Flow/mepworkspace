import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { HvacSpecificationsPartialState } from './hvac-specifications.reducer';
import * as HvacSpecificationsActions from './hvac-specifications.actions';
import { hvacSpecificationsQuery } from './hvac-specifications.selectors';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFacade {
  constructor(private store: Store<HvacSpecificationsPartialState>) {
    console.log('HvacSpecificationsFacade: ', 'constructor'); //TODO remove
  }

  selectedShopId$ = this.store.select(hvacSpecificationsQuery.getSelectedShopId);
  shops$ = this.store.select(hvacSpecificationsQuery.getShops);

  initializeShops(companyName: string) {
    console.log('HvacSpecificationsFacade: ', 'initializeShops Before dispatch ', companyName); //TODO remove

    this.store.dispatch(HvacSpecificationsActions.initializeShops(companyName));
  }
}
