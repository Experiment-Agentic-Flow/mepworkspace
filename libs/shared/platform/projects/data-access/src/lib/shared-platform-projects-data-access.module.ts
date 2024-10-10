import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProjectsFacade } from './+state/projects.facade';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsApiService } from './api-services/projects-api.service';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromProjects from './+state/projects.reducer';
import { reducer } from './+state/projects.reducer';
import { ProjectsEffects } from './+state/projects.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromProjects.PROJECTS_FEATURE_KEY, reducer, { initialState: fromProjects.initialState }),
    EffectsModule.forFeature([ProjectsEffects]),
  ],
  providers: [ProjectsFacade, { provide: ProjectsApi, useExisting: ProjectsApiService }],
})
export class SharedPlatformProjectsDataAccessModule {}
