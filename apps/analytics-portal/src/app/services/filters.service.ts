import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { Observable, of } from 'rxjs';
import { CatalogViewModel } from '../models/catalog-view-model';
import { CompanyRole } from '../models/company-role';
import { CompanyViewModel } from '../models/company-view-model';
import { SearchFiltersViewModel } from '../models/search-filters-view-model';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {

  constructor(public http: HttpClient) { }

  public getAds() {
    return this.http.get(`${environment.notificationServiceUrl}Filters/Ads`);
  }

  public getSearch() {
    return this.http.get(`${environment.notificationServiceUrl}Filters/Search`);
  }
}
