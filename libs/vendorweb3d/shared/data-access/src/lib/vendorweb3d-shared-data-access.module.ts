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
import {
  FITTING_ISSUES_FEATURE_KEY,
  fittingIssuesInitialState,
  fittingIssuesReducer,
} from './+state/fitting-issues/fitting-issues.reducer';
import { Vendorweb3dFittingIssuesFacade } from './+state/fitting-issues/fitting-issues.facade';
import { Vendorweb3dFittingIssuesEffects } from './+state/fitting-issues/fitting-issues.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PRODUCT_FEATURE_KEY, productReducer, { initialState }),
    StoreModule.forFeature(GUEST_TERMS_FEATURE_KEY, guestTermsReducer, { initialState: initialGuestTermsState }),
    StoreModule.forFeature(DOWNLOAD_FILES_FEATURE_KEY, downloadFilesReducer, {
      initialState: downloadFilesInitialState,
    }),
    StoreModule.forFeature(FITTING_ISSUES_FEATURE_KEY, fittingIssuesReducer, {
      initialState: fittingIssuesInitialState,
    }),
    EffectsModule.forFeature([Vendorweb3dProductEffects]),
    EffectsModule.forFeature([Vendorweb3dDownloadFilesEffects]),
    EffectsModule.forFeature([Vendorweb3dFittingIssuesEffects]),
  ],
  providers: [
    Vendorweb3dProductFacade,
    Vendorweb3dGuestTermsFacade,
    Vendorweb3dDownloadFilesFacade,
    Vendorweb3dFittingIssuesFacade,
  ],
})
export class Vendorweb3dSharedDataAccessModule {}
