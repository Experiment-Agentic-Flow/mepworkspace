import { Injectable } from '@angular/core';
import { DistributorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorConfig } from '@hcworkspace/shared/content/distributor/management/data-access';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class DistributorService {

  constructor(private httpClient: HttpClient, private config: DistributorConfig) { }

  getBranches(pageNumber = 1, pageSize = 100): Observable<Paginated<DistributorResponse>> {

    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorURI}/${defaultVersion}/distributors/branches?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<DistributorResponse>>(url);
  }

  getPriceColumns(pageNumber = 1, pageSize = 100): Observable<HttpResponse<Paginated<string>>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorFilesServiceUrl}/${defaultVersion}/pricefiles/pricecolumns?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<string>>(url, { observe: 'response' });
  }
}
