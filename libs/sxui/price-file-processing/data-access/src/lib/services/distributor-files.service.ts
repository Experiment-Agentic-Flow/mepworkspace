import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { MetricsResponseModel } from '@hcworkspace/sxui/price-file-processing/model';
import { DISTRIBUTOR_FILE_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

@Injectable({
  providedIn: 'root',
})
export class DistributorFilesService {
  constructor(
    @Inject(DISTRIBUTOR_FILE_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getMetrics(pageNumber: number, pageSize: number): Observable<Paginated<MetricsResponseModel>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/v1/pricefiles/metrics?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<MetricsResponseModel>>(url);
  }
}
