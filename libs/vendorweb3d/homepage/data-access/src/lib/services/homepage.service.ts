import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { CategoriesData } from '@hcworkspace/vendorweb3d/homepage/model';

@Injectable({
  providedIn: 'root',
})
export class HomePageService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getCategories(pageNum: number = null, pageSize: number = null, apiVer: string = null): Observable<CategoriesData> {
    const url = `${this.baseUri}/categories`;

    const params = {};
    if (pageNum !== null) params['Pagination.PageNumber'] = pageNum;
    if (pageSize !== null) params['Pagination.PageSize'] = pageSize;
    if (apiVer !== null) params['api-version'] = apiVer;

    return this.httpClient.get<CategoriesData>(url, { params });
  }
}
