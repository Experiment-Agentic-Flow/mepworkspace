import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { LivecountProjectsEffects } from './+state/projects.effects';
import { LivecountProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { LivecountInitialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedPlatformProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: LivecountInitialState }),
    EffectsModule.forFeature([LivecountProjectsEffects]),
  ],
  providers: [LivecountProjectsFacade],
  exports: [SharedPlatformProjectsDataAccessModule],
})
export class LivecountProjectsDataAccessModule {}
