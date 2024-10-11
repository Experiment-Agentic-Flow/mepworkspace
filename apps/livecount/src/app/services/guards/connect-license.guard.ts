import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';

@Injectable({
  providedIn: 'root',
})
export class ConnectLicenseGuard  {
  constructor(
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([
      this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
    ]).pipe(
      map(([enableTrimbleConnectProjects]) => {
        if (!enableTrimbleConnectProjects) {
          return this.buildTree(route.data?.connectLicenseGuard?.redirectTo);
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
