import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { Observable } from 'rxjs';
import { DistributorFilesConfig } from '../config/distributor-files.config';
import { MetricsResponseModel } from "../../../../model/src/lib/models/metrics-response.model";

const defaultVersion = 'v1';

@Injectable({
  providedIn: 'root'
})
export class DistributorFilesService {
  constructor(private httpClient: HttpClient, private config: DistributorFilesConfig) {
  }

  getPriceColumns(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<string>>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorFilesURI}/${defaultVersion}/pricefiles/pricecolumns?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<string>>(url, { observe: 'response' });
  }

  getMetrics(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<MetricsResponseModel>>> {
    const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
    const searchParams = new URLSearchParams(paramsObj);

    const url = `${this.config.distributorFilesURI}/${defaultVersion}/pricefiles/metrics?${searchParams.toString()}`;
    return this.httpClient.get<Paginated<MetricsResponseModel>>(url, { observe: 'response' });
  }
}
