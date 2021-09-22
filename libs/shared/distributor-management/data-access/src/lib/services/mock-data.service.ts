import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { map, take } from 'rxjs/operators';

import { InMemoryDbService, RequestInfo } from 'angular-in-memory-web-api';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

import * as mockData from './mock-data.json';

@Injectable({
  providedIn: 'root',
})
export class MockDataService implements InMemoryDbService {
  constructor(private customerFacade: CustomerFacade) {}

  // See https://www.npmjs.com/package/angular-in-memory-web-api for documentation.
  // Note: Special mock-data-{tenantId}.json files can contain data specific to particular customers (defaults to mock-data.json)
  createDb(reqInfo?: RequestInfo) {
    if (!reqInfo) {
      return of([]); // Wait for resetdb command - return empty database
    }

    return this.customerFacade.customer$.pipe(
      take(1),
      map((customer) => {
        const allMockData = (<any>mockData).mockData;
        const customerMockData = customer?.accountId && allMockData[customer.accountId];
        return customerMockData ?? allMockData['default'];
      })
    );
  }
}
