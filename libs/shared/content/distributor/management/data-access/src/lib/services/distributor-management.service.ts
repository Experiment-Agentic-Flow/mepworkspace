import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, mergeMap, retry, retryWhen, switchMap, tap, timeout } from 'rxjs/operators';

import { DistributorManagementConfig } from '../config/distributor-management.config';
import {
  MyDistributor,
  Paginated,
  SearchedDistributor,
} from '@hcworkspace/shared/content/distributor/management/model';

@Injectable({
  providedIn: 'root',
})
export class DistributorManagementService {
  private distributorManagementURI: string;

  constructor(@Inject(DistributorManagementConfig) env: DistributorManagementConfig, private httpClient: HttpClient) {
    this.distributorManagementURI = env.distributorManagementURI + '/v3';
  }

  getDistributors(pageNumber = 1, pageSize = 100): Observable<Paginated<MyDistributor>> {
    const queryParams: string[] = [];
    queryParams.push(`pageNumber=${pageNumber}`);
    queryParams.push(`pageSize=${pageSize}`);

    const url = `${this.distributorManagementURI}/relationships?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<MyDistributor>>(url);
  }

  getMyDistributors(): Observable<MyDistributor[]> {
    const timeoutErrorName = 'TimeoutError';
    const timeoutMS = 15000;
    let timeoutRetried = false;
    return this.httpClient
      .get<Paginated<MyDistributor>>(this.distributorManagementURI + '/relationships?PageNumber=1&PageSize=100')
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
        ),
        map((pagedDistributorResponse) => pagedDistributorResponse?.items || [])
      );
  }

  searchDistributors(
    countryCode: string,
    postalCode: string,
    distance: number,
    industryTypes: string[],
    pageNumber: number,
    pageSize: number
  ) {
    const queryParams: string[] = [];
    queryParams.push(`CountryCode=${encodeURIComponent(countryCode)}`);
    queryParams.push(`PostalCode=${encodeURIComponent(postalCode)}`);
    queryParams.push(`Distance=${encodeURIComponent(distance)}`);
    queryParams.push(...industryTypes.map((industryType) => `IndustryTypes=${encodeURIComponent(industryType)}`));
    queryParams.push(`PageNumber=${pageNumber}`);
    queryParams.push(`PageSize=${pageSize}`);

    const url = `${this.distributorManagementURI}/locations?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<SearchedDistributor>>(url);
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
