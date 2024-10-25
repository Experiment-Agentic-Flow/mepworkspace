import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dRequestLicenseFacade } from './+state/request-license.facade';
import { initialState, REQUEST_LICENSE_FEATURE_KEY, requestLicenseReducer } from './+state/request-license.reducer';

@NgModule({
  imports: [CommonModule, StoreModule.forFeature(REQUEST_LICENSE_FEATURE_KEY, requestLicenseReducer, { initialState })],
  providers: [Vendorweb3dRequestLicenseFacade],
})
export class Vendorweb3dRequestLicenseDataAccessModule {}
