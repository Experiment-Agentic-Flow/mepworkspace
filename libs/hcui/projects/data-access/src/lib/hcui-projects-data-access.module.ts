import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { ProjectsConfig, SharedProjectsDataAccessModule } from '@hcworkspace/shared/projects/data-access';
import { SharedProjectsModelModule } from '@hcworkspace/shared/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { HcuiProjectsEffects } from './+state/projects.effects';
import { HcuiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { HcuiInitialState, reducer } from './+state/projects.reducer';


@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: HcuiInitialState }),
    EffectsModule.forFeature([HcuiProjectsEffects]),
    SharedProjectsDataAccessModule,
    SharedProjectsModelModule
  ],
  providers: [HcuiProjectsFacade],
})
export class HcuiProjectsDataAccessModule {
  
}
