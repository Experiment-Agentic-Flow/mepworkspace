import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApplicationSettingsFacade, AppSettingsStateService } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { Customer, CustomerFacade, LicenseFacade, TrimbleLicense } from '@hcworkspace/shared/mep-license/data-access'
import { ROUTE_PATHS } from '../app.constants';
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
  isSwissRegion$ = of(false);
  appUserRoutePath$ = of(ROUTE_PATHS.JOBS);

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    this.license$ = this.licenseFacade.license$;
    this.isEUContent$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return of();
  }
}
