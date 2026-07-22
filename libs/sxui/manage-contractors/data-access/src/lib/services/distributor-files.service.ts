import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { Observable } from 'rxjs';
import { DISTRIBUTOR_FILE_BASE_URI } from '@hcworkspace/sxui/manage-contractors/tokens';

@Injectable({
  providedIn: 'root',
})
export class DistributorFilesService {
  constructor(
    @Inject(DISTRIBUTOR_FILE_BASE_URI) private baseUri: string,
    private httpClient: HttpClient
  ) {}

  getPriceColumns(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<string>>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.baseUri}/v1/pricefiles/pricecolumns?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<string>>(url, { observe: 'response' });
  }
}
