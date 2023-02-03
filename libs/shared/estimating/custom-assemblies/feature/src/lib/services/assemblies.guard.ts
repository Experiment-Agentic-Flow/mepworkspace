import { RegionIndustries } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AssembliesFeatureConfig } from '../config/assemblies-feature.config';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

@Injectable()
export class AssembliesGuard implements CanActivate {
  constructor(
    private router: Router,
    private stateService: StateService,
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
          this.checkRegionIndustries(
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

  checkRegionIndustries(
    regionsIndustries: RegionIndustries[],
    region: string,
    industries: DiscriminatorIndustry[]
  ): boolean {

    for (let i = 0; i < regionsIndustries.length; i++) {
      if (regionsIndustries[i].region === region) {
        const allIndustries = [industries, regionsIndustries[i].industries];
        // checked if selectedIndustries contains the industries accepted by the application
        const industriesResult = allIndustries.reduce((a, b) => a.filter((c) => b.includes(c)));

        if (industriesResult.length > 0) {
          return true;
        }
      }
    }
    return false;
  }
}
