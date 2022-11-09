import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HcuiProjectsEffects } from './+state/projects.effects';
import { HcuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { HcuiInitialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: HcuiInitialState }),
    EffectsModule.forFeature([HcuiProjectsEffects]),
  ],
  providers: [HcuiProjectsFacade],
  exports: [SharedPlatformProjectsModelModule, SharedPlatformProjectsDataAccessModule],
})
export class HcuiProjectsDataAccessModule {}
