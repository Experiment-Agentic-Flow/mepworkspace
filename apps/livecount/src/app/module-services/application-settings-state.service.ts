import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { StateService as AppSettingsStateService } from '@hcworkspace/shared/application-settings/feature';
import { DiscriminatorIndustry, Region, RegionLanguage } from '@hcworkspace/data-models/estimate-models';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { ROUTE_PATHS } from '../app.constants';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApplicationSettingsApiService extends AppSettingsStateService {
  featureFlagsLoaded$: Observable<boolean>;
  customerName$: Observable<string>;
  customerId$: Observable<string>;
  productSku$: Observable<string>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$ = of(false);
  appUserRoutePath$ = of(ROUTE_PATHS.JOBS);
  applicationId$: Observable<string>;
  improveIndustrySelectionEnabled$: Observable<boolean>;

  selectedCustomer$: Observable<Customer>;
  license$: Observable<TrimbleLicense>;

  constructor(
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.customerName$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data.accountName));
    this.customerId$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data.accountId));
    this.featureFlagsLoaded$ = this.licenseFacade.flagsLoaded$;
    this.productSku$ = this.customerFacade.sku$;
    this.isEUContent$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense)
    );
    this.companyIndustry$ = this.applicationSettingsFacade.industry$;
    this.applicationId$ = of(environment.applicationId);
    this.improveIndustrySelectionEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_ImproveIndustrySelection)
    );
  }

  createLuckinsCustomer(name: string, region: Region | RegionLanguage): Observable<string> {
    return of();
  }
}
