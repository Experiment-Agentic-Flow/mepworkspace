import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromManufacturers from './manufacturers.reducer';
import { Actions } from '@ngrx/effects';

@Injectable()
export class Vendorweb3dManufacturersFacade {
  constructor(
    protected store: Store<fromManufacturers.ManufacturersPartialState>,
    protected actions$: Actions
  ) {}
}
