import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  companyName$: Observable<string>;

  isVendorCodeVisible$: Observable<boolean>;

  countryCode$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  constructor(customerFacade: CustomerFacade, private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();

    this.isVendorCodeVisible$ = of(environment.features.showVendorCode);

    this.companyName$ = customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.requestSupplierFromAddress = environment.requestSupplierFromAddress;
    this.requestSupplierFromName = environment.requestSupplierFromName;
    this.requestSupplierToAddress = environment.requestSupplierToAddress;
    this.requestSupplierToName = environment.requestSupplierToName;

    this.countryCode$ = this.applicationSettingsFacade.region$.pipe(map((region) => (region === 'UK' ? 'GB' : region)));
  }
}
