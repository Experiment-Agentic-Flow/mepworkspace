import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApplicationSettingsFacade,
  AppSettingsStateService
} from '@hcworkspace/application-settings';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  featureFlagsLoaded$: Observable<boolean>;
  featureAppSettings$: Observable<boolean>;
  showSwissRegion$: Observable<boolean>;
  isIndustryRequired$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  constructor(
    private appSettingsFacade: ApplicationSettingsFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private luckinsService: LuckinsSearchService
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.featureAppSettings$ = this.licenseFacade.featureAppSettings$;
    this.showSwissRegion$ = this.licenseFacade.showSwissRegion$;
    this.isIndustryRequired$ = this.licenseFacade.featureIndustrySetting$;
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
  }

  clearCompanySettings(customerId: string) {
    this.appSettingsFacade.clearCompanySettings(customerId);
  }

  createLuckinsCustomer(name: string): Observable<string> {
    return this.luckinsService.createCustomer(name);
  }

  createContractManagementDb(): Observable<boolean> {
    return this.luckinsService.createContractManagementDb();
  }
}
