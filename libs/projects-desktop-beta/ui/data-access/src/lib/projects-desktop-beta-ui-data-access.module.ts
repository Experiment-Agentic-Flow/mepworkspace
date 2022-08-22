import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { SharedProjectsDataAccessModule } from '@hcworkspace/shared/projects/data-access';
import { SharedProjectsModelModule } from '@hcworkspace/shared/projects/model';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProjectsDesktopBetaUiProjectsEffects } from './+state/projects.effects';
import { ProjectsDesktopBetaUiProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { initialState, reducer } from './+state/projects.reducer';
import { BomConfig } from './config/bomConfig';

@NgModule({
  imports: [
    CommonModule,
    SharedProjectsModelModule,
    SharedProjectsDataAccessModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState }),
    EffectsModule.forFeature([ProjectsDesktopBetaUiProjectsEffects]),
  ],
  providers: [ProjectsDesktopBetaUiProjectsFacade],
  exports: [SharedProjectsModelModule, SharedProjectsDataAccessModule],
})
export class ProjectsDesktopBetaUiDataAccessModule {
  static forRoot(config: BomConfig): ModuleWithProviders<ProjectsDesktopBetaUiDataAccessModule> {
    return {
      ngModule: ProjectsDesktopBetaUiDataAccessModule,
      providers: [{ provide: BomConfig, useValue: config }],
    };
  }
}
