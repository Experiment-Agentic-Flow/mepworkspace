import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

import { CustomerFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class DistributorManagementFeatureStateService extends StateService {
  isRecommendDistributorsVisible$: Observable<boolean>;
  companyName$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  sendEmailSuccess$: Observable<void>;
  sendEmailFailure$: Observable<string>;

  constructor(customerFacade: CustomerFacade) {
    super();

    this.isRecommendDistributorsVisible$ = of(true);
    this.companyName$ = customerFacade.selectedCustomer$.pipe(map((customer) => customer?.accountName));

    this.requestSupplierFromAddress = environment.requestSupplierFromAddress;
    this.requestSupplierFromName = environment.requestSupplierFromName;
    this.requestSupplierToAddress = environment.requestSupplierToAddress;
    this.requestSupplierToName = environment.requestSupplierToName;
  }
}
