import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

@Injectable({ providedIn: 'root' })
export class DistributorManagementFeatureStateService extends StateService {
  companyName$: Observable<string>;

  showRelationsAdditionalColumns$: Observable<boolean>;
  isSendToERPEnabled$: Observable<boolean>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  countryCode$: Observable<string>;

  constructor(
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.showRelationsAdditionalColumns$ = of(environment.features.showRelationsAdditionalColumns);
    this.isSendToERPEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));

    this.companyName$ = this.customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.requestSupplierFromAddress = environment.requestSupplierFromAddress;
    this.requestSupplierFromName = environment.requestSupplierFromName;
    this.requestSupplierToAddress = environment.requestSupplierToAddress;
    this.requestSupplierToName = environment.requestSupplierToName;

    this.countryCode$ = this.applicationSettingsFacade.region$.pipe(map((region) => (region === 'UK' ? 'GB' : region)));
  }
}
