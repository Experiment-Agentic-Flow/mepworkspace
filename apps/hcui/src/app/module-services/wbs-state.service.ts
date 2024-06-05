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
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;
  estimateRegion$: Observable<Region>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  featureProFixedWBS$: Observable<boolean>;
  featureHvacIndustry$: Observable<boolean>;
  estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  featureNewCompanyWBSPage$: Observable<boolean>;
  featureEstimateLevelWBS$: Observable<boolean>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private hcuiEstimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.companySettings$ = this.appSettingsFacade.applicationSettings$;
    this.estimateIndustry$ = this.hcuiEstimatesFacade.selectedEstimateIndustry$;
    this.estimateRegion$ = this.hcuiEstimatesFacade.selectedEstimateRegion$;
    this.featureProFixedWBS$ = this.licenseFacade.featureProFixedWBS$;
    this.featureHvacIndustry$ = this.licenseFacade.featureHvacIndustry$;
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    this.featureNewCompanyWBSPage$ = this.licenseFacade.featureNewCompanyWBSPage$;
    this.featureEstimateLevelWBS$ = this.licenseFacade.featureEstimateLevelWBS$;
  }
}
