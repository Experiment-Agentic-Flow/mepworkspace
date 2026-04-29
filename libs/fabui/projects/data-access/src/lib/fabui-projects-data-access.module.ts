import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProjectsEffects } from './+state/projects.effects';
import { ProjectsFacade } from './+state/projects.facade';
import * as fromProjects from './+state/projects.reducer';
import { ProjectsDataAccessConfig } from './config/projects.config';
import { projectsWebStorageScopeProviders } from './web-storage.scope';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, fromProjects.projectsReducer),
    EffectsModule.forFeature([ProjectsEffects]),
    BrowserModule,
    HttpClientModule,
  ],
  providers: [ProjectsFacade, ...projectsWebStorageScopeProviders],
})
export class FabuiProjectsDataAccessModule {
  static forRoot(config: ProjectsDataAccessConfig): ModuleWithProviders<FabuiProjectsDataAccessModule> {
    return {
      ngModule: FabuiProjectsDataAccessModule,
      providers: [{ provide: ProjectsDataAccessConfig, useValue: config }],
    };
  }
}
