import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { CONTRACTOR_INTEGRATION_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';
import { ErpProjectResponse, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ContractorIntegrationService {
  constructor(
    @Inject(CONTRACTOR_INTEGRATION_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getErpProjects(pageNumber = 1, pageSize = 100): Observable<Paginated<ErpProjectResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const queryParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/v3/erpProjects/summaries?${queryParams.toString()}`;
    return this.httpClient.get<Paginated<ErpProjectResponse>>(url);
  }
}
