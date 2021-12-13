import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade, AppSettingsStateService } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { LuckinsSetupService } from '@hcworkspace/luckinsmodule';
import { Customer, CustomerFacade, LicenseFacade, TrimbleLicense } from '@hcworkspace/shared/mep-license/data-access'
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  featureFlagsLoaded$: Observable<boolean>;
  selectedCustomer$: Observable<Customer>;
  license$: Observable<TrimbleLicense>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  appUserRoutePath$: Observable<string>;
  
  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private luckinsSetupService: LuckinsSetupService,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    this.license$ = this.licenseFacade.license$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.appUserRoutePath$ = this.licenseFacade.featureProjects$.pipe(map((isFeatureEnabled) => isFeatureEnabled ? 'projects' : 'estimates'));
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return this.luckinsSetupService.createCustomer(name, region);
  }
}
