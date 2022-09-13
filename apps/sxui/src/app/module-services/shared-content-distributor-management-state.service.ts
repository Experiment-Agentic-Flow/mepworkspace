import { Injectable } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {

  companyName$: Observable<string>;

  requestSupplierFromAddress: string;
  requestSupplierFromName: string;
  requestSupplierToAddress: string;
  requestSupplierToName: string;

  constructor() {
    super();

    this.companyName$ = EMPTY;
  }
}
