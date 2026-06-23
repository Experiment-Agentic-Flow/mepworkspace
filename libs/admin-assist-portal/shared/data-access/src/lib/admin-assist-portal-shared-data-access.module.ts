import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as reducer from './+state/shared.reducer';
import { SharedFacade } from './+state/shared.facade';
import { AdminAssistPortalConstants } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants";
import { SharedApi } from './api/shared-api';
import { SharedApiService } from './api/shared-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(AdminAssistPortalConstants.SHARED_FEATURE_KEY, reducer.sharedReducer)
  ],
  providers: [
    SharedFacade,
    { provide: SharedApi, useExisting: SharedApiService }
  ],
})
export class AdminAssistPortalSharedDataAccessModule { }