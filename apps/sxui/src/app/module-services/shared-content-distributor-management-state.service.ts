import { Injectable } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  isRecommendDistributorsEnabled$: Observable<boolean>;

  companyName$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  constructor() {
    super();

    this.isRecommendDistributorsEnabled$ = of(false);
    this.companyName$ = EMPTY;
  }
}
