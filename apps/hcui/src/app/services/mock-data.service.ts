import { Injectable } from '@angular/core';
import { take } from 'rxjs/operators';

import { InMemoryDbService } from 'angular-in-memory-web-api';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

import * as mockData from './mock-data.json';
import * as mockData_1593037024311155 from './mock-data-1593037024311155.json';

@Injectable({
  providedIn: 'root',
})
export class MockDataService implements InMemoryDbService {
  tenantId = undefined;

  constructor(customerFacade: CustomerFacade) {
    customerFacade.customer$.pipe(take(1)).subscribe((customer) => (this.tenantId = customer.accountId));
  }

  // See https://www.npmjs.com/package/angular-in-memory-web-api for documentation.
  // Note: Special mock-data-{tenantId}.json files can contain data specific to particular customers (defaults to mock-data.json)
  createDb() {
    if (this.tenantId === '1593037024311155') {
      return (<any>mockData_1593037024311155).mockData;
    }

    return (<any>mockData).mockData;
  }
}
