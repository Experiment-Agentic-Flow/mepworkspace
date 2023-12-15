import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { mergeMap, retryWhen, timeout } from 'rxjs/operators';

import { DistributorManagementConfig } from '../config/distributor-management.config';
import {
  MyDistributor,
  Paginated
  } from '@hcworkspace/shared/content/distributor/management/model';

@Injectable({
  providedIn: 'root',
})
export class DistributorManagementService {
  private distributorManagementURI: string;

  constructor(@Inject(DistributorManagementConfig) env: DistributorManagementConfig, private httpClient: HttpClient) {
    this.distributorManagementURI = env.distributorManagementURI + '/v3';
  }

  getMyDistributors(pageNumber = 1, pageSize = 100): Observable<Paginated<MyDistributor>> {
    const queryParams: string[] = [];
    queryParams.push(`pageNumber=${pageNumber}`);
    queryParams.push(`pageSize=${pageSize}`);

    let timeoutRetried = false;
    const timeoutErrorName = 'TimeoutError';
    const timeoutMS = 15000;

    const url = `${this.distributorManagementURI}/relationships?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<MyDistributor>>(url)
      .pipe(
        timeout(timeoutMS),
        retryWhen((errors) =>
          errors.pipe(
            mergeMap((error) => {
              if (error.name === timeoutErrorName && !timeoutRetried) {
                timeoutRetried = true;
                return of(error);
              } else {
                return throwError(error);
            }
          })
        )
      )
    );
  }

  deleteDistributor(relationshipId: string) {
    return this.httpClient.delete(`${this.distributorManagementURI}/relationships/${relationshipId}`);
  }

  submitConnectionRequest(distributorId: string) {
    const body = {
      distributorId,
    };
    return this.httpClient.post<MyDistributor>(this.distributorManagementURI + '/relationships', body);
  }
}
