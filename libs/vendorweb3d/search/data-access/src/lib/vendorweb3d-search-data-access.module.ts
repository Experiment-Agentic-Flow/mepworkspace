import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dSearchEffects } from './+state/search.effects';
import { Vendorweb3dSearchFacade } from './+state/search.facade';
import * as fromSearch from './+state/search.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSearch.SEARCH_FEATURE_KEY, fromSearch.reducer, fromSearch.initialState),
    EffectsModule.forFeature([Vendorweb3dSearchEffects]),
  ],
  providers: [Vendorweb3dSearchFacade],
})
export class Vendorweb3dSearchDataAccessModule {}
