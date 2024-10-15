import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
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
    return this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(
      take(1),
      map(enableTrimbleConnectProjects => {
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
