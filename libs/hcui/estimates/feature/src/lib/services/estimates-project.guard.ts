import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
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
    return this.stateService.allUserProjects$.pipe(
      withLatestFrom(
        this.stateService.selectedProject$,
      ),
      switchMap(([allProjects, selectedProject]) => {
        const projectId = next.params?.projectId ?? selectedProject.id;

        if (projectId === NO_PROJECT) {
          return of(true);
        }

        const canActivateRoute = allProjects.some(project => project.id === projectId) || selectedProject.access === 'NO_ACCESS';

        return canActivateRoute ? of(true) : this.buildTree('');
      }));
  }
}
