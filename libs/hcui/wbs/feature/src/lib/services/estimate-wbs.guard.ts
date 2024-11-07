import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Observable, of } from 'rxjs';
import { switchMap, withLatestFrom } from 'rxjs/operators';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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
        this.wbsStateService.featureHvacIndustry$
      ),
      switchMap(([estimate, companySettings, hvacIndustryEnabled]) => {

        let companyWbsList = [];
        const companyCategories = this.wbsFacade.getCompanyCategoriesWithoutTier(
          companySettings.region,
          this.setAvailableIndustry(hvacIndustryEnabled)
        );
        companyCategories.subscribe(
          (res) =>
            (companyWbsList = res.map((category) => ({
              id: category.id,
            })))
        );

        const hcuiEstimate = estimate as HcuiEstimate;
        console.log(companyWbsList);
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

  private setAvailableIndustry(hvacEnabled: boolean): DiscriminatorIndustry[] {
    // Electrical and Mechanical are always enabled
    const industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
    if (hvacEnabled) {
      industries.push(DiscriminatorIndustry.HVAC);
    }
    return industries;
  }
}
