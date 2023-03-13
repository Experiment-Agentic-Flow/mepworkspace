import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectGuard implements CanActivate {
  constructor(
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return combineLatest([
      this.licenseFacade.featureFlagData$.pipe(take(1)),
      this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
      this.projectsFacade.selectedProjectId$.pipe(take(1)),
    ]).pipe(
      map(([featureFlagData, isStandaloneBrowserApp, selectedProjectId]) => {
        if (featureFlagData.LC_TrimbleConnectProjects && isStandaloneBrowserApp && !selectedProjectId) {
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
