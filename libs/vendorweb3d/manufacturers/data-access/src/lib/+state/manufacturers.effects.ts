import { Injectable } from '@angular/core';
import { Actions } from '@ngrx/effects';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';

@Injectable()
export class Vendorweb3dManufacturersEffects {
  constructor(
    protected actions$: Actions,
    protected manufacturersFacade: Vendorweb3dManufacturersFacade
  ) {}
}
