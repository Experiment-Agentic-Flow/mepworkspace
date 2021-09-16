import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { DistributorManagementConfig } from './config/distributorManagementConfig';
import { Distributor } from './models/distributor';

@Injectable({
  providedIn: 'root',
})
export class DistributorManagementService {
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(DistributorManagementConfig) private env: DistributorManagementConfig,
    private httpClient: HttpClient
  ) {}

  getMyDistributors(): Observable<Distributor[]> {
    // return this.httpClient.get<Distributor[]>(this.env.distributorManagementURI, this.headers);
    return of(<any>[
      {
        distributorId: '234235',
        distributorName: 'AMP',
        distributorAddress: '206 Tanglewood Rd., Jamestown, NY 14701',
        statusChangeDate: '03/11/2021 06:29pm',
      },
      {
        distributorId: '23798',
        distributorName: 'Associated of Los Angeles',
        distributorAddress: '68 Edgefield St., Danville, VA 24540',
        statusChangeDate: '04/11/2021 06:29pm',
      },
      {
        distributorId: '345345',
        distributorName: 'Average Market Price - Canada',
        distributorAddress: '9979 E. Newbridge St., West Fargo, ND 58078',
        statusChangeDate: '04/11/2021 06:29pm',
      },
    ]);
  }
}
