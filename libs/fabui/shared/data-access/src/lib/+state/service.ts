import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';

@Injectable({ providedIn: 'root' })
export class DataAccessService {
  private readonly API_SERVICE_BASE_URI = inject(API_SERVICE_BASE_URI);

  constructor(private httpClient: HttpClient) {}

  getPicklists(listNames: string[]): Observable<
    {
      listName: string;
      list: { key: string; value: string }[];
    }[]
  > {
    const params = new URLSearchParams();
    listNames.forEach((name) => params.append('list', name));
    const url = `${this.API_SERVICE_BASE_URI}/picklists?${params.toString()}`;
    return this.httpClient.get<any>(url).pipe(
      map((result) => {
        const picklistTypes = result.picklists;
        const lists = picklistTypes.map((type: any) => ({
          listName: type.name,
          list: type.items.map((item: any) => ({
            key: item.value,
            value: item.label,
          })),
        }));
        return lists;
      })
    );
  }
}
