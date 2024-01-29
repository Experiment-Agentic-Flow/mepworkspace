import { Inject, Injectable } from "@angular/core";
import { DistributorConfig } from "../config/distributor.config";
import { HttpClient } from "@angular/common/http";
import { Paginated, SearchedDistributor } from "@hcworkspace/shared/content/distributor/management/model";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class DistributorService {
  private distributorURI: string;

  constructor(@Inject(DistributorConfig) config, private httpClient: HttpClient) {
    this.distributorURI = config.distributorURI;
  }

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

    const url = `${this.distributorURI}/v1/distributors/locations?${queryParams.join('&')}`;
    return this.httpClient.get<Paginated<SearchedDistributor>>(url);
  }
}
