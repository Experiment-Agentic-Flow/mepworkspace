import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectGuard implements CanActivate {
  constructor(private projectsFacade: ProjectsFacade, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.projectsFacade.selectedProjectId$.pipe(
      switchMap((selectedProjectId) => {
        if (!selectedProjectId) {
          return this.buildTree(route.data?.projectGuard?.redirectTo);
        }

        return of(true);
      })
    );
  }

  private buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }
}
