import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { GetPicklistValuesResponse, PickListName } from '@hcworkspace/fabui/shared/picklist/models';
import { PickListDataAccessConfig } from '../config/picklist.config';

@Injectable({
  providedIn: 'root',
})
export class PickListService {
  
  private readonly httpClient = inject(HttpClient);
  private dataAccessConfig: PickListDataAccessConfig = inject(PickListDataAccessConfig);

  getPickList(list: PickListName[]): Observable<GetPicklistValuesResponse> {
    const params = new HttpParams({ fromObject: { list } });
    return this.httpClient.get<GetPicklistValuesResponse>(`${this.dataAccessConfig.corsaApiUrl}/picklists`, { params });
  }
}