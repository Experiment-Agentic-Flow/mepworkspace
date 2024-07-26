import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  companyName$: Observable<string>;

  showRelationsAdditionalColumns$: Observable<boolean>;
  isSendToERPEnabled$: Observable<boolean>;

  countryCode$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  constructor(
    customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    super();

    this.showRelationsAdditionalColumns$ = of(environment.features.showRelationsAdditionalColumns);
    this.isSendToERPEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));

    this.companyName$ = customerFacade.customer$.pipe(map((customer) => customer?.accountName));

    this.requestSupplierFromAddress = environment.requestSupplierFromAddress;
    this.requestSupplierFromName = environment.requestSupplierFromName;
    this.requestSupplierToAddress = environment.requestSupplierToAddress;
    this.requestSupplierToName = environment.requestSupplierToName;

    this.countryCode$ = this.applicationSettingsFacade.region$.pipe(map((region) => (region === 'UK' ? 'GB' : region)));
  }
}
