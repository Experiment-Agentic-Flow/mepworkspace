import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { HcuiProjectsFacade } from '@hcworkspace/hcui/projects/data-access';

@Injectable({
  providedIn: 'root',
})
export class DeletedProjectGuard {
  constructor(private projectsFacade: HcuiProjectsFacade, private router: Router) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.projectsFacade.hasProjectDeletedError$.pipe(
      switchMap((hasProjectDeletedError) => {
        return hasProjectDeletedError === true ? this.buildTree(next.data?.deletedProjectGuard?.redirectTo) : of(true);
      })
    );
  }
}
