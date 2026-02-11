import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { Observable } from 'rxjs';
import { ManufacturersData } from '@hcworkspace/vendorweb3d/manufacturers/model';

@Injectable({
  providedIn: 'root',
})
export class ManufacturersService {
  constructor(
    private readonly httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  getManufacturers(
    pageNum: number = null,
    pageSize: number = null,
    apiVer: string = null
  ): Observable<ManufacturersData> {
    const url = `${this.baseUri}/manufacturers`;

    const params = {};
    if (pageNum !== null) params['pageNumber'] = pageNum;
    if (pageSize !== null) params['pageSize'] = pageSize;
    if (apiVer !== null) params['api-version'] = apiVer;

    return this.httpClient.get<ManufacturersData>(url, { params });
  }
}
