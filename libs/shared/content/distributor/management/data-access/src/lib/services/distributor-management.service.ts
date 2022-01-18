import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { filter, map, switchMapTo } from 'rxjs/operators';

import { DistributorManagementConfig } from '../config/distributor-management.config';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import {
  Distributor,
  MyDistributor,
  Paginated,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';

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

  getMyDistributors(): Observable<MyDistributor[]> {
    return this.httpClient
      .get<Paginated<MyDistributor>>(this.distributorManagementURI + '/relationships', this.headers)
      .pipe(map((pagedDistributorResponse) => pagedDistributorResponse.items));
  }

  searchDistributors(
    postalCode: string,
    distance: number,
    industryTypes: string[],
    pageNumber: number,
    pageSize: number
  ) {
    const queryParams: string[] = [];
    queryParams.push(`PostalCode=${encodeURIComponent(postalCode)}`);
    queryParams.push(`Distance=${encodeURIComponent(distance)}`);
    queryParams.push(...industryTypes.map((industryType) => `IndustryTypes=${encodeURIComponent(industryType)}`));
    queryParams.push(`PageNumber=${pageNumber}`);
    queryParams.push(`PageSize=${pageSize}`);

    const url = `${this.distributorManagementURI}/locations?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<SearchedDistributor>>(url, this.headers);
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
