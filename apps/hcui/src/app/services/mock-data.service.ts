import { Injectable } from '@angular/core';
import { map, take } from 'rxjs/operators';

import { InMemoryDbService, RequestInfo } from 'angular-in-memory-web-api';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';

import * as mockData from './mock-data.json';
// Add any tenant Ids required for testing here...
import * as mockData_1593037024311155 from './mock-data-1593037024311155.json';

@Injectable({
  providedIn: 'root',
})
export class MockDataService implements InMemoryDbService {
  constructor(private customerFacade: CustomerFacade) {}

  // See https://www.npmjs.com/package/angular-in-memory-web-api for documentation.
  // Note: Special mock-data-{tenantId}.json files can contain data specific to particular customers (defaults to mock-data.json)
  createDb(reqInfo?: RequestInfo) {
    return this.customerFacade.customer$.pipe(
      // Using "filter" causes the browser to hang if there are no customer details,
      // this must be due to angular-in-memory-web-api waiting for createDb() to return...
      //filter((customer) => !!customer),
      take(1),
      map((customer) => {
        // Add any tenant Ids required for testing here...
        if (customer?.accountId === '1593037024311155') {
          return (<any>mockData_1593037024311155).mockData;
        }

        return (<any>mockData).mockData;
      })
    );
  }
}
