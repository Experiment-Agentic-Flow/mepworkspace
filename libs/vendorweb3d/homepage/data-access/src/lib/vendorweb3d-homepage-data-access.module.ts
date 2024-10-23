import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dHomePageEffects } from './+state/homepage.effects';
import { Vendorweb3dHomePageFacade } from './+state/homepage.facade';
import { HOMEPAGE_FEATURE_KEY, homePageReducer, initialState } from './+state/homepage.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(HOMEPAGE_FEATURE_KEY, homePageReducer, { initialState }),
    EffectsModule.forFeature([Vendorweb3dHomePageEffects]),
  ],
  providers: [Vendorweb3dHomePageFacade],
})
export class Vendorweb3dHomePageDataAccessModule {}
