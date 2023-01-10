import { HttpClient, HttpResponse } from '@angular/common/http';
import { DistributorIntegrationConfig } from './../config/distributor-integration.config';
import { Inject, Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class DistributorIntegrationService {
  private distributorIntegrationURI: string;

  constructor(@Inject(DistributorIntegrationConfig) config, private httpClient: HttpClient) {
    this.distributorIntegrationURI = config.distributorIntegrationURI + '/v3';
  }

  getErpRegistrations(distributorId: string, queryType: string) {
    const queryParams: string[] = [];

    queryParams.push(`DistributorId=${encodeURIComponent(distributorId)}`);
    queryParams.push(`QueryType=${encodeURIComponent(queryType)}`);

    const url = `${this.distributorIntegrationURI}/ErpRegistrations?${queryParams.join('&')}`;

    return this.httpClient.get(url, { observe: 'response' });
  }
}
