import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { DISTRIBUTOR_INTEGRATION_BASE_URI } from '@hcworkspace/sxui/procurement-projects/tokens';

@Injectable({
  providedIn: 'root',
})
export class DistributorIntegrationService {
  constructor(
    @Inject(DISTRIBUTOR_INTEGRATION_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getErpRegistrations(distributorId: string, queryType: string) {
    const paramsObj = { DistributorId: distributorId, QueryType: queryType };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/ErpRegistrations?${searchParams.toString()}`;

    return this.httpClient.get(url, { observe: 'response' });
  }
}
