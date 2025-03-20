import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { Vendorweb3dRequestLicenseFacade } from './+state/request-license.facade';
import { initialState, REQUEST_LICENSE_FEATURE_KEY, requestLicenseReducer } from './+state/request-license.reducer';
import { Vendorweb3dSharedDataAccessModule } from '@hcworkspace/vendorweb3d/shared/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(REQUEST_LICENSE_FEATURE_KEY, requestLicenseReducer, { initialState }),
    Vendorweb3dSharedDataAccessModule,
  ],
  providers: [Vendorweb3dRequestLicenseFacade],
})
export class Vendorweb3dRequestLicenseDataAccessModule {}
