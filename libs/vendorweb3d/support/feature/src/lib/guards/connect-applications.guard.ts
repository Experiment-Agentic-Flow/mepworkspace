import { Injectable } from '@angular/core';
import { EnvironmentsService } from '@hcworkspace/vendorweb3d/shared/feature';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { combineLatest, Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ConnectApplicationsGuard implements CanActivate {
  constructor(
    private authenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private environmentsService: EnvironmentsService,
    private router: Router
  ) {}

  canActivate(): Observable<boolean | UrlTree> {
    return combineLatest([this.authenticateFacade.validAuthentication$, this.licenseFacade.licenseCheckedOut$]).pipe(
      switchMap(([isAuthenticated, hasLicense]) => {
        if (isAuthenticated && hasLicense && this.environmentsService.isNotProduction() && !this.environmentsService.isQA()) {
          this.authenticateFacade.authenticatedLogin();
          return of(true);
        } else {
          return this.buildTree();
        }
      })
    );
  }

  buildTree(): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl('/');
    return of(tree);
  }
}
