import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HcuiProjectsEffects } from './+state/projects.effects';
import { HcuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { HcuiInitialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedProjectsModelModule,
    SharedProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: HcuiInitialState }),
    EffectsModule.forFeature([HcuiProjectsEffects]),
  ],
  providers: [HcuiProjectsFacade],
  exports: [SharedProjectsModelModule, SharedProjectsDataAccessModule],
})
export class HcuiProjectsDataAccessModule {}
