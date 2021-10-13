import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/application-settings/feature';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsStateService extends StateService {
  featureFlagsLoaded$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  license$: Observable<TrimbleLicense>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  featureProjects$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    //this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    // this.license$ = this.licenseFacade.license$;
    // this.isEUContent$ = this.licenseFacade.isEUContent$;
    // this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
    // this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    // this.featureProjects$ = this.licenseFacade.featureProjects$;
  }
}
