import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'apps/analytics-portal/src/environments/environment';
import { Observable, of } from 'rxjs';
import { RegionalViewModel } from '../models/regional-view-model';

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

  public getRegions() {
    return [
      {
        stateCode: 'Ms',
        stateName: 'Massechusetts',
        counties: [
          {countyId: 1, countyName: 'Amss'},
          {countyId: 2, countyName: 'Bmss'},
          {countyId: 3, countyName: 'Cmss'},
          {countyId: 4, countyName: 'Dmss'}
        ]
      },
      {
        stateCode: 'OH',
        stateName: 'Ohio',
        counties: [
          {countyId: 1, countyName: 'AOh'},
          {countyId: 2, countyName: 'BOh'},
          {countyId: 3, countyName: 'COh'},
          {countyId: 4, countyName: 'DOh'}
        ]
      }
      ,
      {
        stateCode: 'MI',
        stateName: 'Mwchi',
        counties: [
          {countyId: 1, countyName: 'MOh'},
          {countyId: 2, countyName: 'NOh'},
          {countyId: 3, countyName: 'OOh'},
          {countyId: 4, countyName: 'POh'}
        ]
      }
    ] as RegionalViewModel[];
  }
}
