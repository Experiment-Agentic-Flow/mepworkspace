import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  companyName$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  constructor(customerFacade: CustomerFacade) {
    super();

    this.companyName$ = customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.requestSupplierFromAddress = environment.requestSupplierFromAddress;
    this.requestSupplierFromName = environment.requestSupplierFromName;
    this.requestSupplierToAddress = environment.requestSupplierToAddress;
    this.requestSupplierToName = environment.requestSupplierToName;
  }
}
