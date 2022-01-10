import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter, map, switchMapTo } from 'rxjs/operators';

import { DistributorManagementConfig } from './config/distributor-management.config';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Distributor, PaginatedDistributors } from '@hcworkspace/shared/content/distributor/management/model';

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
    return this.httpClient
      .get<PaginatedDistributors>(this.distributorManagementURI, this.headers)
      .pipe(map((pagedDistributorResponse) => pagedDistributorResponse.items));
  }

  searchDistributors(postalCode: string, distance: number, industryTypes: string[]) {
    let queryParams: string[] = [];

    if (!!postalCode?.trim()) {
      queryParams.push(`PostalCode=${encodeURIComponent(postalCode)}`);
    }

    if (distance > 0) {
      queryParams.push(`Distance=${encodeURIComponent(distance)}`);
    }

    if (industryTypes?.length > 0) {
      queryParams.push(...industryTypes.map((industryType) => `IndustryTypes=${encodeURIComponent(industryType)}`));
    }

    queryParams.push(`PageNumber=1`);
    queryParams.push(`PageSize=100`);

    const url = `${this.distributorManagementURI}/locations?${queryParams.join('&')}`;
    return this.httpClient
      .get<PaginatedDistributors>(url, this.headers)
      .pipe(map((pagedDistributorResponse) => pagedDistributorResponse.items));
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
