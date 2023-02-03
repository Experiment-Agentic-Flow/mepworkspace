import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromJobManagement from './+state/job-management.reducer';
import { JobManagementEffects } from './+state/job-management.effects';
import { JobManagementFacade } from './+state/job-management.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromJobManagement.JOB_MANAGEMENT_FEATURE_KEY, fromJobManagement.jobManagementReducer),
    EffectsModule.forFeature([JobManagementEffects]),
  ],
  providers: [JobManagementFacade],
})
export class ConstructionContentPortalJobManagementDataAccessModule {}
