import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Observable } from 'rxjs';
import { CompanySettings, DiscriminatorIndustry, Region, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;
  estimateRegion$: Observable<Region>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  featureProWBS$: Observable<boolean>;
  featureProFixedWBS$: Observable<boolean>;
  estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private hcuiEstimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.companySettings$ = this.appSettingsFacade.companySettings$;
    this.estimateIndustry$ = this.hcuiEstimatesFacade.selectedEstimateIndustry$;
    this.estimateRegion$ = this.hcuiEstimatesFacade.selectedEstimateRegion$;
    this.featureProWBS$ = this.licenseFacade.featureProWBS$;
    this.featureProFixedWBS$ = this.licenseFacade.featureProFixedWBS$;
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
  }
}
