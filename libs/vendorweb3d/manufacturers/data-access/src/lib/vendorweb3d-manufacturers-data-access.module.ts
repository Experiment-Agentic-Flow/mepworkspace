import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dManufacturersEffects } from './+state/manufacturers.effects';
import { Vendorweb3dManufacturersFacade } from './+state/manufacturers.facade';
import { manufacturersReducer, initialState, MANUFACTURERS_FEATURE_KEY } from './+state/manufacturers.reducer';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MANUFACTURERS_FEATURE_KEY, manufacturersReducer, { initialState }),
    EffectsModule.forFeature([Vendorweb3dManufacturersEffects]),
    Vendorweb3dSharedDataAccessModule,
  ],
  providers: [Vendorweb3dManufacturersFacade],
})
export class Vendorweb3dManufacturersDataAccessModule {}
