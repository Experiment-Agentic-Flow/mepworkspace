import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dProductEffects } from './+state/product/product.effects';
import { Vendorweb3dProductFacade } from './+state/product/product.facade';
import { productReducer, initialState, PRODUCT_FEATURE_KEY } from './+state/product/product.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PRODUCT_FEATURE_KEY, productReducer, { initialState }),
    EffectsModule.forFeature([Vendorweb3dProductEffects]),
  ],
  providers: [Vendorweb3dProductFacade],
})
export class Vendorweb3dSharedDataAccessModule {}
