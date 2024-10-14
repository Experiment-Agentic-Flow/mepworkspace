import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({
  providedIn: 'root',
})
export class StandaloneBrowserAppGuard  {
  constructor(
    private router: Router,
    private authenticateApi: AuthenticateApi
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([
      this.authenticateApi.hasIdToken$.pipe(take(1)),
    ]).pipe(
      map(([isStandaloneBrowserApp]) => {
        if (!isStandaloneBrowserApp) {
          return this.buildTree(route.data?.standaloneBrowserAppGuard?.redirectTo);
        }
        return true;
      })
    );
  }

  private buildTree(url: string): UrlTree {
    const tree: UrlTree = this.router.parseUrl(url);
    return tree;
  }
}
