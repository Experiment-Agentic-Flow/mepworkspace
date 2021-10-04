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
  headers = { headers: { 'No-Toast-On-Error': 'true' } };

  constructor(
    @Inject(DistributorManagementConfig) private env: DistributorManagementConfig,
    customerFacade: CustomerFacade,
    private httpClient: HttpClient
  ) {
    // Look out for change to logged-in customer, then reset the mock database
    customerFacade.customer$
      .pipe(
        filter((customer) => !!customer),
        switchMapTo(httpClient.post<any>('commands/resetdb', undefined))
      )
      .subscribe();
  }

  getMyDistributors(): Observable<Distributor[]> {
    return this.httpClient.get<Distributor[]>(this.env.distributorManagementURI, this.headers);
  }

  deleteDistributor(id: string) {
    return this.httpClient.delete(`${this.env.distributorManagementURI}/${id}`, this.headers);
  }
}
