import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../../module-services/livecount-connect-license.service';

@Injectable({
  providedIn: 'root',
})
export class ProjectGuard implements CanActivate {
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([
      this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
      this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
      this.projectsFacade.selectedProjectId$.pipe(take(1)),
    ]).pipe(
      map(([enableTrimbleConnectProjects, isStandaloneBrowserApp, selectedProjectId]) => {
        if (enableTrimbleConnectProjects && isStandaloneBrowserApp && !selectedProjectId) {
          return this.buildTree(route.data?.projectGuard?.redirectTo);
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
