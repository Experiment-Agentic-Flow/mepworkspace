import { Injectable } from '@angular/core';

import { ProjectsActions, ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { combineLatest, merge } from 'rxjs';
import { filter, mapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ActivatedRouteSnapshot } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class CreateEstimateResolverService  {
  constructor(private actions$: Actions, private projectsFacade: ProjectsFacade, private stateService: StateService) {}

  resolve(route: ActivatedRouteSnapshot) {
    const projectId = route.params.projectId;
  

    this.stateService.isProjectsLoaded$.pipe(take(1))
    .subscribe(isLoaded => {
      if (!isLoaded) {
        this.stateService.loadCustomerProjects();        
      }
    });
    
    combineLatest([this.stateService.allUserProjects$,this.stateService.isProjectsLoaded$]).pipe(
      filter(([allProjects, isLoaded]) => isLoaded),
      take(1))
      .subscribe(([allProjects,isLoaded]) => {
        this.projectsFacade.selectProject(projectId);
      });

      return this.actions$.pipe(ofType(ProjectsActions.selectProject), mapTo(true));
  }
}
