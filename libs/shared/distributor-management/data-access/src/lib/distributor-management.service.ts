import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter, switchMapTo } from 'rxjs/operators';

import { DistributorManagementConfig } from './config/distributor-management.config';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Distributor } from '@hcworkspace/shared/distributor-management/model';

@Injectable({
  providedIn: 'root',
})
export class DistributorManagementService {
  private headers = { headers: { 'No-Toast-On-Error': 'true' } };
  private distributorManagementURI: string;

  constructor(
    @Inject(DistributorManagementConfig) env: DistributorManagementConfig,
    customerFacade: CustomerFacade,
    private httpClient: HttpClient
  ) {
    this.distributorManagementURI = env.distributorManagementURI + '/v3';

    // Look out for change to logged-in customer, then reset the mock database
    customerFacade.customer$
      .pipe(
        filter((customer) => !!customer),
        switchMapTo(httpClient.post<any>('commands/resetdb', undefined))
      )
      .subscribe();
  }

  getMyDistributors(): Observable<Distributor[]> {
    return this.httpClient.get<Distributor[]>(this.distributorManagementURI, this.headers);
  }

  searchDistributors(zipCode: string, distance: number, industry: string) {
    const encodedZipCode = encodeURIComponent(zipCode);
    const encodedDistance = encodeURIComponent(distance);
    const encodedIndustry = encodeURIComponent(industry);
    const url =
      `${this.distributorManagementURI}?zipCode=${encodedZipCode}` +
      `&distance=${encodedDistance}` +
      `&industry=${encodedIndustry}`;
    return this.httpClient.get<Distributor[]>(url, this.headers);
  }

  deleteDistributor(id: string) {
    return this.httpClient.delete(`${this.distributorManagementURI}/${id}`, this.headers);
  }

  submitConnectionRequest(distributor: Distributor, accountNumber: string, distributorMessage: string) {
    const body = {
      ...distributor,
      accountNumber: accountNumber,
      distributorMessage: distributorMessage,
    };
    return this.httpClient.post<Distributor>(this.distributorManagementURI + '/newConnection', body, this.headers);
  }
}
