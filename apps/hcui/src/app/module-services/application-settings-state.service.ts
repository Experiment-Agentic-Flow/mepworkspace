import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettingsStateService } from '@hcworkspace/application-settings';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/persist';
import { Customer, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { LuckinsSetupService } from '@hcworkspace/luckinsmodule';
import { TrimbleLicense } from '@hcworkspace/meplicense';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  featureFlagsLoaded$: Observable<boolean>;
  featureAppSettings$: Observable<boolean>;
  showSwissRegion$: Observable<boolean>;
  isIndustryRequired$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  license$: Observable<TrimbleLicense>;

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private luckinsSetupService: LuckinsSetupService
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.featureAppSettings$ = this.licenseFacade.featureAppSettings$;
    this.showSwissRegion$ = this.licenseFacade.showSwissRegion$;
    this.isIndustryRequired$ = this.licenseFacade.featureIndustrySetting$;
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    this.license$ = this.licenseFacade.license$;
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return this.luckinsSetupService.createCustomer(name, region);
  }

  createContractManagementDb(): Observable<boolean> {
    return this.luckinsSetupService.createContractManagementDb();
  }
}
