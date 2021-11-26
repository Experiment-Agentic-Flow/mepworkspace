import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import * as fromProjects from './+state/projects.reducer';
import { EffectsModule } from '@ngrx/effects';
import { ProjectsEffects } from './+state/projects.effects';
import { ProjectsConfig } from './config/projectsConfig';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, fromProjects.projectsReducer, {
      initialState: fromProjects.initialState
    }),
    EffectsModule.forFeature([ProjectsEffects])],
})
export class SharedProjectsDataAccessModule {
  static forRoot(config: ProjectsConfig): ModuleWithProviders<SharedProjectsDataAccessModule> {
    return {
      ngModule: SharedProjectsDataAccessModule,
      providers: [{ provide: ProjectsConfig, useValue: config }]
    };
  }
}
