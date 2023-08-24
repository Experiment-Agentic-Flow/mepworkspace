import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable()
export class AssembliesGuard implements CanActivate {
  constructor(
    private router: Router,
    private stateService: StateService,
    private regionsIndustriesHelper: RegionsIndustriesHelper
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.applicationSettings$.pipe(
      switchMap((companySettings) => {
        const regionsIndustries = this.stateService.supportedRegionIndustries;

        if (
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            regionsIndustries,
            companySettings.region,
            companySettings.selectedIndustries
          )
        ) {
          return of(true);
        }

        const redirectTo = next.data?.assembliesGuard?.redirectTo;
        return this.buildTree(redirectTo);
      })
    );
  }
}
