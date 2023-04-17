import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AssembliesFeatureConfig } from '../config/assemblies-feature.config';
import { AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

@Injectable()
export class AssembliesGuard implements CanActivate {
  constructor(
    private router: Router,
    private stateService: StateService,
    private assembliesHelper: AssembliesHelper,
    @Inject(AssembliesFeatureConfig) private assembliesFeatureConfig: AssembliesFeatureConfig
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.stateService.applicationSettings$.pipe(
      switchMap((companySettings) => {
        const regionsIndustriesConfig = this.assembliesFeatureConfig.regionsIndustriesConfig.regionsIndustries;

        if (
          this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            regionsIndustriesConfig,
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
