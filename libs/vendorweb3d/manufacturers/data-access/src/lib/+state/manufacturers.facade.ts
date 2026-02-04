import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromManufacturers from './manufacturers.reducer';
import { Actions } from '@ngrx/effects';
import * as ManufacturersActions from './manufacturers.actions';
import { manufacturersQuery } from './manufacturers.selectors';

@Injectable()
export class Vendorweb3dManufacturersFacade {
  manufacturersItems$ = this.store.select(manufacturersQuery.selectManufacturersItems);
  areManufacturersLoading$ = this.store.select(manufacturersQuery.selectManufacturersLoading);
  manufacturersPageNumber$ = this.store.select(manufacturersQuery.selectManufacturersPageNumber);
  manufacturersTotalPages$ = this.store.select(manufacturersQuery.selectManufacturersTotalPages);
  manufacturersPageSize$ = this.store.select(manufacturersQuery.selectManufacturersPageSize);

  constructor(
    protected store: Store<fromManufacturers.ManufacturersPartialState>,
    protected actions$: Actions
  ) {}

  loadManufacturersData(pageNum: number = null, pageSize: number = null, apiVer: string = null): void {
    this.store.dispatch(ManufacturersActions.loadManufacturers({ pageNum, pageSize, apiVer }));
  }

  resetState(): void {
    this.store.dispatch(ManufacturersActions.resetState());
  }
}
