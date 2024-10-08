import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dManufacturersEffects } from './+state/manufacturers.effects';
import { Vendorweb3dManufacturersFacade } from './+state/manufacturers.facade';
import * as fromManufacturers from './+state/manufacturers.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromManufacturers.MANUFACTURERS_FEATURE_KEY, fromManufacturers.reducer, fromManufacturers.initialState),
    EffectsModule.forFeature([Vendorweb3dManufacturersEffects]),
  ],
  providers: [Vendorweb3dManufacturersFacade],
})
export class Vendorweb3dManufacturersDataAccessModule {}
