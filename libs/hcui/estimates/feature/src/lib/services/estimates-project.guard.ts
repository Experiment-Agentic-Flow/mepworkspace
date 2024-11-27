import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable, of } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';


@Injectable()
export class EstimatesProjectGuard {
  constructor(private router: Router,
    private stateService: StateService,
  ) { }

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {

    this.stateService.isProjectsLoaded$.pipe(take(1))
    .subscribe(isLoaded => {
      if (!isLoaded) {
        this.stateService.loadCustomerProjects();
      }
    });

    return combineLatest([this.stateService.allUserProjects$, this.stateService.isProjectsLoaded$]).pipe(
      filter(([allProjects, isLoaded]) => isLoaded),
      withLatestFrom(
        this.stateService.selectedProject$,
      ),
      switchMap(([allProjects, selectedProject]) => {
        const projectId = next.params?.projectId ?? selectedProject.id;

        if (projectId === NO_PROJECT) {
          return of(true);
        }

        const canActivateRoute = allProjects[0].some(project => project.id === projectId) || selectedProject.access === 'NO_ACCESS';

        return canActivateRoute ? of(true) : this.buildTree('');
      }));
  }
}
