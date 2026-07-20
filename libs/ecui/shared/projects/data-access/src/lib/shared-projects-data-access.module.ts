import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { projectsReducer, initialProjectsState, ECUI_PROJECTS_FEATURE_KEY } from './+state/projects.reducer';
import { ProjectsEffects } from './+state/projects.effects';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as SharedPlatformProjectsDataAccess from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectConfig } from './config/project.config';
import { ProjectsFacade } from './+state/projects.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ECUI_PROJECTS_FEATURE_KEY, projectsReducer, { initialState: initialProjectsState }),
    EffectsModule.forFeature([ProjectsEffects]),

    // Aug 2023: only declaring the store of the shared platform implementation for compatibility with other libraries (see HON-23114)
    StoreModule.forFeature(
      SharedPlatformProjectsDataAccess.PROJECTS_FEATURE_KEY,
      SharedPlatformProjectsDataAccess.reducer,
      { initialState: SharedPlatformProjectsDataAccess.initialState }
    ),
  ],
  providers: [ProjectsFacade],
})
export class SharedProjectsDataAccessModule {
  static forRoot(config: ProjectConfig): ModuleWithProviders<SharedProjectsDataAccessModule> {
    return {
      ngModule: SharedProjectsDataAccessModule,
      providers: [{ provide: ProjectConfig, useValue: config }],
    };
  }
}
