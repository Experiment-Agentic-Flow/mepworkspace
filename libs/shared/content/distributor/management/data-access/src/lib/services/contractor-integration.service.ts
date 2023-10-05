import { Inject, Injectable } from "@angular/core";
import { ContractorIntegrationConfig } from "../config/contractor-integration.config";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { ErpVendorResponse, Paginated } from "@hcworkspace/shared/content/distributor/management/model";

@Injectable({
  providedIn: 'root'
})
export class ContractorIntegrationService {
  private contractorIntegrationURI: string;

  constructor(@Inject(ContractorIntegrationConfig) config,  private httpClient: HttpClient) {
    this.contractorIntegrationURI = config.contractorIntegrationURI;
  }

  getErpVendors(pageNumber = 1, pageSize = 100): Observable<Paginated<ErpVendorResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const queryParams = new URLSearchParams(paramsObj);

    const url = `${this.contractorIntegrationURI}/erpVendors?${queryParams.toString()}`;
    return this.httpClient.get<Paginated<ErpVendorResponse>>(url);
  }
}
