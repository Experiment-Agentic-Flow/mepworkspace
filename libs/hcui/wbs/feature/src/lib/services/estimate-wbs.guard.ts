import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { of } from 'rxjs';
import { switchMap, take, withLatestFrom } from 'rxjs/operators';
import { FeatureFlags } from '../../../../wbs-flags';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

export const canActivateEstimateWbs: CanActivateFn = (next) => {
  const estimatesFacade = inject(HcuiEstimatesFacade);
  const applicationSettingsApi = inject(ApplicationSettingsApi);
  const wbsFacade = inject(WbsFacade);
  const router = inject(Router);
  const featureFlagsApi = inject(FeatureFlagsApi);

  const hvacIndustryEnabled = featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);

  return estimatesFacade.selectedEstimate$.pipe(
    withLatestFrom(applicationSettingsApi.applicationSettings$),
    switchMap(([estimate, companySettings]) => {
      let companyWbsList = [];
      const companyCategories = wbsFacade.getCompanyCategoriesWithoutTier(
        companySettings.region,
        setAvailableIndustry(hvacIndustryEnabled())
      );
      companyCategories.pipe(take(1)).subscribe((res) => {
        companyWbsList = res.map((category) => ({
          id: category.id,
        }));
      });

      const hcuiEstimate = estimate as HcuiEstimate;
      const isEstimateWithCompanyEstimateWbs =
        estimate &&
        hcuiEstimate.workBreakdownTreeList &&
        hcuiEstimate.workBreakdownTreeList.some((wbs) => companyWbsList.some((cWbs) => cWbs.id === wbs.id));
      if (isEstimateWithCompanyEstimateWbs) {
        return buildTree(next.data?.estimateWbsGuard?.redirectTo);
      }
      return of(true);
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }

  function setAvailableIndustry(hvacEnabled: boolean): Industry[] {
    // Electrical and Mechanical are always enabled
    const industries = [Industry.Electrical, Industry.Mechanical];
    if (hvacEnabled) {
      industries.push(Industry.HVAC);
    }
    return industries;
  }
};
