import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Tier } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';

@Injectable()
export class EstimateWbsGuard {
  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private wbsStateService: WbsStateService,
    private wbsFacade: WbsFacade,
    private router: Router
  ) {}

  buildTree(url: string): Observable<UrlTree> {
    const tree: UrlTree = this.router.parseUrl(url);
    return of(tree);
  }

  canActivate(next: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    return this.estimatesFacade.selectedEstimate$.pipe(
      withLatestFrom(
        this.wbsStateService.companySettings$,
        this.wbsStateService.featureProFixedWBS$,
        this.wbsStateService.featureHvacIndustry$
      ),
      switchMap(([estimate, companySettings, featureProFixedWBS, hvacIndustryEnabled]) => {

        let companyWbsList = [];
        const tier = featureProFixedWBS ? Tier.Pro : Tier.Base;

        const companyCategories = this.wbsFacade.getCompanyCategories(
          companySettings.region,
          tier,
          this.setAvailableIndustry(hvacIndustryEnabled, companySettings.selectedIndustries)
        );
        companyCategories.subscribe(
          (res) =>
            (companyWbsList = res.map((category) => ({
              id: category.id,
            })))
        );

        const hcuiEstimate = estimate as HcuiEstimate;
        const isEstimateWithCompanyEstimateWbs =
          estimate &&
          hcuiEstimate.workBreakdownTreeList &&
          hcuiEstimate.workBreakdownTreeList.some((wbs) => companyWbsList.some((cWbs) => cWbs.id === wbs.id));
        if (isEstimateWithCompanyEstimateWbs ) {
          return this.buildTree(next.data?.estimateWbsGuard?.redirectTo);
        }
        return of(true);
      })
    );
  }

  private setAvailableIndustry(
    hvacEnabled: boolean,
    companyIndustries: DiscriminatorIndustry[] = []
  ): DiscriminatorIndustry[] {
    if (!hvacEnabled) {
      return companyIndustries.filter((industry) => industry !== DiscriminatorIndustry.HVAC);
    }
    return companyIndustries;
  }
}
