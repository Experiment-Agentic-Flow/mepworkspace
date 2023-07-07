import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CorrectProjectIdGuard implements CanActivate {
  constructor(private projectFacade: ProjectsFacade,
    private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.projectFacade.allUserProjects$.pipe(switchMap((projects) => {

      const selectedProjectId = route.paramMap.get('projectId');

      if (!projects  || !projects.find((pr) => pr.id === selectedProjectId)) {
        return this.buildTree('projects');
      }
      return of(true);
    }));

  }
  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
