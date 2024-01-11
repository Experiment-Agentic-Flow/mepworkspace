import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LivecountProjectsEffects } from './+state/projects.effects';
import { LivecountProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { LivecountInitialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsModelModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: LivecountInitialState }),
    EffectsModule.forFeature([LivecountProjectsEffects]),
  ],
  providers: [LivecountProjectsFacade],
  exports: [SharedPlatformProjectsModelModule, SharedPlatformProjectsDataAccessModule],
})
export class LivecountProjectsDataAccessModule {}
