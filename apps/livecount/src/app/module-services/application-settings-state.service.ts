import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApplicationSettingsFacade, AppSettingsStateService } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access'
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';

import { ROUTE_PATHS } from '../app.constants';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  featureFlagsLoaded$: Observable<boolean>;
  //selectedCustomer$: Observable<Customer>;
  customerName$: Observable<string>;
  customerId$: Observable<string>;
  
  //license$: Observable<TrimbleLicense>;
  productSku$: Observable<string>;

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
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data.name));
    this.customerId$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data.id));
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    this.productSku$ = this.customerFacade.sku$;
    this.isEUContent$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense));
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return of();
  }
}
