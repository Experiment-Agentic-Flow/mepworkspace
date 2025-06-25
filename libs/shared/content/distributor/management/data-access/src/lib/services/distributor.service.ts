import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Paginated, SearchedDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Observable } from 'rxjs';
import { DISTRIBUTOR_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({
  providedIn: 'root',
})
export class DistributorService {
  constructor(
    @Inject(DISTRIBUTOR_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  searchDistributors(
    countryCode: string,
    postalCode: string,
    distance: number,
    industryTypes: string[],
    pageNumber: number,
    pageSize: number
  ): Observable<Paginated<SearchedDistributor>> {
    const queryParams: string[] = [];
    queryParams.push(`CountryCode=${encodeURIComponent(countryCode)}`);
    queryParams.push(`PostalCode=${encodeURIComponent(postalCode)}`);
    queryParams.push(`Distance=${encodeURIComponent(distance)}`);
    queryParams.push(...industryTypes.map((industryType) => `IndustryTypes=${encodeURIComponent(industryType)}`));
    queryParams.push(`PageNumber=${pageNumber}`);
    queryParams.push(`PageSize=${pageSize}`);

    const url = `${this.baseUri}/v1/distributors/locations?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<SearchedDistributor>>(url);
  }
}
