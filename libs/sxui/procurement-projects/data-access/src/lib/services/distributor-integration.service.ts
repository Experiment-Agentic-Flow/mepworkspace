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
    const paramsObj = { DistributorId: distributorId, QueryType: queryType }
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.distributorIntegrationURI}/ErpRegistrations?${searchParams.toString()}`;

    return this.httpClient.get(url, { observe: 'response' });
  }
}
