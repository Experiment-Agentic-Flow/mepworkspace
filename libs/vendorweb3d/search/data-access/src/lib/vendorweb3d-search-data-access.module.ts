import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dSearchEffects } from './+state/search.effects';
import { Vendorweb3dSearchFacade } from './+state/search.facade';
import { searchReducer, initialState, SEARCH_FEATURE_KEY } from './+state/search.reducer';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(SEARCH_FEATURE_KEY, searchReducer, { initialState }),
    EffectsModule.forFeature([Vendorweb3dSearchEffects]),
    Vendorweb3dSharedDataAccessModule,
  ],
  providers: [Vendorweb3dSearchFacade],
})
export class Vendorweb3dSearchDataAccessModule {}
