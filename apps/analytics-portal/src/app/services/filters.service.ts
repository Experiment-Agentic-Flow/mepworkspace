import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { Observable, of } from 'rxjs';
import { CatalogViewModel } from '../models/catalog-view-model';
import { CompanyRole } from '../models/company-role';
import { CompanyViewModel } from '../models/company-view-model';
import { CustomerRole } from '../models/customer-role';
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
      {id: 1, name: 'firstco', role: CompanyRole.Manufacturer},
      {id: 2, name: 'secondco', role: CompanyRole.Manufacturer},
      {id: 3, name: 'thirdco', role: CompanyRole.Manufacturer},
      {id: 4, name: 'fourthdco', role: CompanyRole.Manufacturer},
      {id: 5, name: 'afirstco', role: CompanyRole.Manufacturer},
      {id: 6, name: 'asecondco', role: CompanyRole.Manufacturer},
      {id: 7, name: 'athirdco', role: CompanyRole.Manufacturer},
      {id: 8, name: 'afourthdco', role: CompanyRole.Manufacturer},
    ];
    const mockCatalogs: CatalogViewModel[] = [
      {catalogKey: '0item',  commodity: '0cat'},
      {catalogKey: '1item',  commodity: '1cat'},
      {catalogKey: '2item',  commodity: '2cat'},
      {catalogKey: '3item',  commodity: '3cat'},
      {catalogKey: '4item',  commodity: '4cat'},
      {catalogKey: '5item',  commodity: '0cat'},
      {catalogKey: '6item',  commodity: '1cat'},
      {catalogKey: '7item',  commodity: '2cat'},
      {catalogKey: '8item',  commodity: '3cat'},
      {catalogKey: '9item',  commodity: '4cat'},
      {catalogKey: '10item',  commodity: '0cat'},
      {catalogKey: '11item',  commodity: '1cat'},
      {catalogKey: '12item',  commodity: '2cat'},
      {catalogKey: '13item',  commodity: '3cat'},
      {catalogKey: '14item',  commodity: '4cat'},
      {catalogKey: '15item',  commodity: '0cat'},
      {catalogKey: '16item',  commodity: '1cat'},
      {catalogKey: '17item',  commodity: '2cat'},
      {catalogKey: '18item',  commodity: '3cat'},
      {catalogKey: '19item',  commodity: '4cat'},
      {catalogKey: '20item',  commodity: '0cat'},
      {catalogKey: '21item',  commodity: '1cat'},
      {catalogKey: '22item',  commodity: '2cat'},
      {catalogKey: '23item',  commodity: '3cat'},
      {catalogKey: '24item',  commodity: '4cat'},
      {catalogKey: '25item',  commodity: '0cat'},
      {catalogKey: '26item',  commodity: '1cat'},
      {catalogKey: '27item',  commodity: '2cat'},
      {catalogKey: '28item',  commodity: '3cat'},
      {catalogKey: '29item',  commodity: '4cat'},
      {catalogKey: '30item',  commodity: '0cat'},
      {catalogKey: '31item',  commodity: '1cat'},
      {catalogKey: '32item',  commodity: '2cat'},
      {catalogKey: '33item',  commodity: '3cat'},
      {catalogKey: '34item',  commodity: '4cat'},
      {catalogKey: '35item',  commodity: '0cat'},
      {catalogKey: '36item',  commodity: '1cat'},
      {catalogKey: '37item',  commodity: '2cat'},
      {catalogKey: '38item',  commodity: '3cat'},
      {catalogKey: '39item',  commodity: '4cat'},
      {catalogKey: '40item',  commodity: '0cat'},
      {catalogKey: '41item',  commodity: '1cat'},
      {catalogKey: '42item',  commodity: '2cat'},
      {catalogKey: '43item',  commodity: '3cat'},
      {catalogKey: '44item',  commodity: '4cat'},
      {catalogKey: '45item',  commodity: '0cat'},
      {catalogKey: '46item',  commodity: '1cat'},
      {catalogKey: '47item',  commodity: '2cat'},
      {catalogKey: '48item',  commodity: '3cat'},
      {catalogKey: '49item',  commodity: '4cat'},
      {catalogKey: '50item',  commodity: '0cat'},
      {catalogKey: '51item',  commodity: '1cat'},
      {catalogKey: '52item',  commodity: '2cat'},
      {catalogKey: '53item',  commodity: '3cat'},
      {catalogKey: '54item',  commodity: '4cat'},
      {catalogKey: '55item',  commodity: '0cat'},
      {catalogKey: '56item',  commodity: '1cat'},
      {catalogKey: '57item',  commodity: '2cat'},
      {catalogKey: '58item',  commodity: '3cat'},
      {catalogKey: '59item',  commodity: '4cat'},
      {catalogKey: '60item',  commodity: '0cat'},
      {catalogKey: '61item',  commodity: '1cat'},
      {catalogKey: '62item',  commodity: '2cat'},
      {catalogKey: '63item',  commodity: '3cat'},
      {catalogKey: '64item',  commodity: '4cat'},
      {catalogKey: '65item',  commodity: '0cat'},
      {catalogKey: '66item',  commodity: '1cat'},
      {catalogKey: '67item',  commodity: '2cat'},
      {catalogKey: '68item',  commodity: '3cat'},
      {catalogKey: '69item',  commodity: '4cat'},
      {catalogKey: '70item',  commodity: '0cat'},
      {catalogKey: '71item',  commodity: '1cat'},
      {catalogKey: '72item',  commodity: '2cat'},
      {catalogKey: '73item',  commodity: '3cat'},
      {catalogKey: '74item',  commodity: '4cat'},
      {catalogKey: '75item',  commodity: '0cat'},
      {catalogKey: '76item',  commodity: '1cat'},
      {catalogKey: '77item',  commodity: '2cat'},
      {catalogKey: '78item',  commodity: '3cat'},
      {catalogKey: '79item',  commodity: '4cat'},
      {catalogKey: '80item',  commodity: '0cat'},
      {catalogKey: '81item',  commodity: '1cat'},
      {catalogKey: '82item',  commodity: '2cat'},
      {catalogKey: '83item',  commodity: '3cat'},
      {catalogKey: '84item',  commodity: '4cat'},
      {catalogKey: '85item',  commodity: '0cat'},
      {catalogKey: '86item',  commodity: '1cat'},
      {catalogKey: '87item',  commodity: '2cat'},
      {catalogKey: '88item',  commodity: '3cat'},
      {catalogKey: '89item',  commodity: '4cat'},
      {catalogKey: '90item',  commodity: '0cat'},
      {catalogKey: '91item',  commodity: '1cat'},
      {catalogKey: '92item',  commodity: '2cat'},
      {catalogKey: '93item',  commodity: '3cat'},
      {catalogKey: '94item',  commodity: '4cat'},
      {catalogKey: '95item',  commodity: '0cat'},
      {catalogKey: '96item',  commodity: '1cat'},
      {catalogKey: '97item',  commodity: '2cat'},
      {catalogKey: '98item',  commodity: '3cat'},
      {catalogKey: '99item',  commodity: '4cat'},
    ];
    const response: SearchFiltersViewModel = {
      companies: mockCompanies, catalog: mockCatalogs,
    };
    return of(response);
  }
}
