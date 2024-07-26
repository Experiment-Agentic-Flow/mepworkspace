import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Observable } from 'rxjs';
import {
  CompanySettings,
  DiscriminatorIndustry,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;
  estimateRegion$: Observable<Region>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  featureProFixedWBS$: Observable<boolean>;
  featureHvacIndustry$: Observable<boolean>;
  estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  featureEstimateLevelWBS$: Observable<boolean>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private hcuiEstimatesFacade: HcuiEstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.companySettings$ = this.appSettingsFacade.applicationSettings$;
    this.estimateIndustry$ = this.hcuiEstimatesFacade.selectedEstimateIndustry$;
    this.estimateRegion$ = this.hcuiEstimatesFacade.selectedEstimateRegion$;
    this.featureProFixedWBS$ = this.featureFlagsApi.featureProFixedWBS$;
    this.featureHvacIndustry$ = this.featureFlagsApi.featureHvacIndustry$;
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    this.featureEstimateLevelWBS$ = this.featureFlagsApi.featureEstimateLevelWBS$;
  }
}
