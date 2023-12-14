import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ContractorIntegrationConfig } from "@hcworkspace/shared/content/distributor/management/data-access";
import { ErpProjectResponse, Paginated } from "@hcworkspace/sxui/procurement-projects/model";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ContractorIntegrationService {
  private contractorIntegrationURI: string;

  constructor(@Inject(ContractorIntegrationConfig) config, private httpClient: HttpClient) {
    this.contractorIntegrationURI = config.contractorIntegrationURI;
  }

  getErpProjects(pageNumber = 1, pageSize = 100): Observable<Paginated<ErpProjectResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const queryParams = new URLSearchParams(paramsObj);

    const url = `${this.contractorIntegrationURI}/erpProjects/summaries?${queryParams.toString()}`;
    return this.httpClient.get<Paginated<ErpProjectResponse>>(url);
  }
}
