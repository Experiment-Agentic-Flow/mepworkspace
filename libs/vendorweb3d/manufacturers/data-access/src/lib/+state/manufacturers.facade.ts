import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromManufacturers from './manufacturers.reducer';
import { Actions } from '@ngrx/effects';
import * as ManufacturersActions from './manufacturers.actions';

@Injectable()
export class Vendorweb3dManufacturersFacade {
  constructor(
    protected store: Store<fromManufacturers.ManufacturersPartialState>,
    protected actions$: Actions
  ) {}

  loadManufacturersData(pageNum: number = null, pageSize: number = null, apiVer: string = null): void {
    this.store.dispatch(ManufacturersActions.loadManufacturers({pageNum, pageSize, apiVer}));
  }
}
