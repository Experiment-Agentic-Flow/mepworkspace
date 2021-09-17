import { Injectable } from '@angular/core';
import { InMemoryDbService } from 'angular-in-memory-web-api';

@Injectable({
  providedIn: 'root',
})
export class MockDataService implements InMemoryDbService {
  constructor() {}

  // Note that each record must have an "id" property - this is required by Angular In-memory Web API
  createDb() {
    return {
      distributors: [
        {
          id: 1,
          distributorId: '234235',
          distributorName: 'AMP',
          distributorAddress: '206 Tanglewood Rd., Jamestown, NY 14701',
          statusChangeDate: '03/11/2021 06:29pm',
          status: 'Approved',
        },
        {
          id: 2,
          distributorId: '23798',
          distributorName: 'Associated of Los Angeles',
          distributorAddress: '68 Edgefield St., Danville, VA 24540',
          statusChangeDate: '04/11/2021 06:29pm',
          status: 'Submitted',
        },
        {
          id: 3,
          distributorId: '345345',
          distributorName: 'Average Market Price - Canada',
          distributorAddress: '9979 E. Newbridge St., West Fargo, ND 58078',
          statusChangeDate: '04/11/2021 06:29pm',
          status: 'Rejected',
        },
      ],
    };
  }
}
