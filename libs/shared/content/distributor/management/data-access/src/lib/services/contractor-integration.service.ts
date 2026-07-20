import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ErpVendorResponse, Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { CONTRACTOR_INTEGRATION_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({
  providedIn: 'root',
})
export class ContractorIntegrationService {
  constructor(
    @Inject(CONTRACTOR_INTEGRATION_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getErpVendors(pageNumber = 1, pageSize = 100): Observable<Paginated<ErpVendorResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const queryParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/v3/erpVendors?${queryParams.toString()}`;
    return this.httpClient.get<Paginated<ErpVendorResponse>>(url);
  }
}
