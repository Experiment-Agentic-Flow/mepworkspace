import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { projectsReducer, initialProjectsState, PROJECTS_FEATURE_KEY } from './+state/projects.reducer';
import { ProjectsEffects } from './+state/projects.effects';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { ProjectConfig } from './config/project.config';
import { ProjectsFacade } from './+state/projects.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(PROJECTS_FEATURE_KEY, projectsReducer, { initialState: initialProjectsState }),
    EffectsModule.forFeature([ProjectsEffects])
  ],
  providers: [ProjectsFacade]
})
export class TwineuiProjectsDataAccessModule {
  static forRoot(config: ProjectConfig): ModuleWithProviders<TwineuiProjectsDataAccessModule> {
    return {
      ngModule: TwineuiProjectsDataAccessModule,
      providers: [{ provide: ProjectConfig, useValue: config }]
    };
  }
}
