import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { Observable, of } from 'rxjs';
import { CatalogViewModel } from '../models/catalog-view-model';
import { CompanyViewModel } from '../models/company-view-model';
import { SearchFiltersViewModel } from '../models/search-filters-view-model';

@Injectable({
  providedIn: 'root'
})
export class FiltersService {

  constructor(public http: HttpClient) { }

  public getAds() {
    return this.http.get(`${environment.notificationServiceUrl}Ads`);
  }

  public getSearch(): Observable<SearchFiltersViewModel> {
    const mockCompanies: CompanyViewModel[] = [
      {id: 1, name: 'firstco', role: 'manufacturer'},
      {id: 2, name: 'secondco', role: 'manufacturer'},
      {id: 3, name: 'thirdco', role: 'manufacturer'},
      {id: 4, name: 'fourthdco', role: 'manufacturer'},
    ];
    const mockCatalogs: CatalogViewModel[] = [
      {catalogKey: 'firstitem',  commodity: 'firstcat'},
      {catalogKey: 'seconditem', commodity: 'firstcat'},
      {catalogKey: 'thirditem',  commodity: 'firstcat'},
      {catalogKey: 'fourthitem', commodity: 'secondcat'},
      {catalogKey: 'fifthitem',  commodity: 'secondcat'},
      {catalogKey: 'sixthitem',  commodity: 'secondcat'},
    ];
    const response: SearchFiltersViewModel = {
      companies: mockCompanies, catalog: mockCatalogs,
    };
    return of(response);
  }
}
