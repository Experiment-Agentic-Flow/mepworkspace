import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class DeletedProjectGuard {
  constructor(private projectsApi: ProjectsApi, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.projectsApi.isProjectDeleted$.pipe(
      switchMap((isProjectDeleted) => {
        return isProjectDeleted === true ? this.buildTree(next.data?.deletedProjectGuard?.redirectTo) : of(true);
      })
    );
  }
}
