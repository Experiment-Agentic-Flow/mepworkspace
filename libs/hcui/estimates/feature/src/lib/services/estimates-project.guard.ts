import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable()
export class EstimatesProjectGuard implements CanActivate {
  constructor(private router: Router, private stateService: StateService) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.allUserProjects$.pipe(
      withLatestFrom(this.stateService.selectedProjectId$),
      switchMap(([allProjects, selectedProjectId]) => {
        const projectId = next.params?.projectId ?? selectedProjectId;

        if (projectId === NO_PROJECT) {
          return of(true);
        }

        // Cannot access projects if user hasn't loaded projects
        if (!allProjects) {
          return this.buildTree('projects');
        }

        const selectedProject = projectId ? allProjects.find((x) => x.id && x.id === projectId) : undefined;

        return selectedProject === undefined ? this.buildTree('projects') : of(true);
      })
    );
  }
}
