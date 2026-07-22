import { Inject, Injectable } from '@angular/core';
import { DistributorResponse } from '@hcworkspace/sxui/manage-contractors/model';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { DISTRIBUTOR_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root',
})
export class DistributorService {
  constructor(
    @Inject(DISTRIBUTOR_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getBranches(pageNumber = 1, pageSize = 100): Observable<Paginated<DistributorResponse>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/${defaultVersion}/distributors/branches?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<DistributorResponse>>(url);
  }

  initializeCustomerId() {
    const url = `${this.baseUri}/${defaultVersion}/initialSetup`;
    return this.httpClient.put(url, {});
  }
}
