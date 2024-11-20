import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dProductEffects } from './+state/product/product.effects';
import { Vendorweb3dProductFacade } from './+state/product/product.facade';
import { productReducer, initialState, PRODUCT_FEATURE_KEY } from './+state/product/product.reducer';
import {
  GUEST_TERMS_FEATURE_KEY,
  guestTermsReducer,
  initialGuestTermsState,
} from './+state/guest-terms/guest-terms.reducer';
import { Vendorweb3dGuestTermsFacade } from './+state/guest-terms/guest-terms.facade';
import {
  DOWNLOAD_FILES_FEATURE_KEY,
  downloadFilesInitialState,
  downloadFilesReducer,
} from './+state/download-files/download-files.reducer';
import { Vendorweb3dDownloadFilesEffects } from './+state/download-files/download-files.effects';
import { Vendorweb3dDownloadFilesFacade } from './+state/download-files/download-files.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PRODUCT_FEATURE_KEY, productReducer, { initialState }),
    StoreModule.forFeature(GUEST_TERMS_FEATURE_KEY, guestTermsReducer, { initialState: initialGuestTermsState }),
    StoreModule.forFeature(DOWNLOAD_FILES_FEATURE_KEY, downloadFilesReducer, {
      initialState: downloadFilesInitialState,
    }),
    EffectsModule.forFeature([Vendorweb3dProductEffects]),
    EffectsModule.forFeature([Vendorweb3dDownloadFilesEffects]),
  ],
  providers: [Vendorweb3dProductFacade, Vendorweb3dGuestTermsFacade, Vendorweb3dDownloadFilesFacade],
})
export class Vendorweb3dSharedDataAccessModule {}
