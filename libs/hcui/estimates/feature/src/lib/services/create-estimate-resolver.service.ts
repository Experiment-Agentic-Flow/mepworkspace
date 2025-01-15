import { Injectable } from '@angular/core';

import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge } from 'rxjs';
import { filter, mapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ActivatedRouteSnapshot } from '@angular/router';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

@Injectable({
  providedIn: 'root',
})
export class CreateEstimateResolverService  {
  constructor(private projectsApi: ProjectsApi) {}

  resolve(route: ActivatedRouteSnapshot) {
    const projectId = route.params.projectId;

    this.projectsApi.isProjectsLoaded$.pipe(take(1))
    .subscribe(isLoaded => {
      if (!isLoaded) {
        this.projectsApi.loadCustomerProjects();        
      }
    });
    
    this.projectsApi.isProjectsLoaded$.pipe(
      filter((isLoaded) => isLoaded),
      take(1))
      .subscribe(() => {
        this.projectsApi.selectProject(projectId);
    });

    return this.projectsApi.selectedProject$.pipe(take(1));
  }
}
