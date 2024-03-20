import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ProjectsFacade } from './+state/projects.facade';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { ProjectsApiService } from './api-services/projects-api.service';

@NgModule({
  imports: [CommonModule],
  providers: [ProjectsFacade, { provide: ProjectsApi, useExisting: ProjectsApiService }],
})
export class SharedPlatformProjectsDataAccessModule {}
