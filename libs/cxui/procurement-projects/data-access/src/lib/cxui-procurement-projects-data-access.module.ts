import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SharedProjectsDataAccessModule } from '@hcworkspace/shared/projects/data-access';
import { SharedProjectsModelModule } from '@hcworkspace/shared/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { CxuiProjectsEffects } from './+state/projects.effects';
import { CxuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { CxuiInitialState, reducer } from './+state/projects.reducer';

@NgModule({
  imports: [
    CommonModule,
    SharedProjectsModelModule,
    SharedProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: CxuiInitialState }),
    EffectsModule.forFeature([CxuiProjectsEffects]),
  ],
  providers: [CxuiProjectsFacade],
  exports: [SharedProjectsModelModule, SharedProjectsDataAccessModule],
})
export class CxuiProcurementProjectsDataAccessModule { }
