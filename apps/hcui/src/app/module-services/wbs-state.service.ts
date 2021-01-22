import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { AuthFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { CompanySettings, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;
  estimateRegion$: Observable<Region>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;

  constructor(
    private authFacade: AuthFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.accessToken$ = this.authFacade.token$;
    this.companySettings$ = this.appSettingsFacade.companySettings$;
    this.estimateIndustry$ = this.estimatesFacade.selectedEstimateIndustry$;
    this.estimateRegion$ = this.estimatesFacade.selectedEstimateRegion$;
  }
}
