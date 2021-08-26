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
export class HcuiProjectsDataAccessModule {
  static forRoot(config: ProjectsConfig): ModuleWithProviders<HcuiProjectsDataAccessModule> {
    return {
      ngModule: HcuiProjectsDataAccessModule,
      providers: [{ provide: ProjectsConfig, useValue: config }]
    };
  }
}
