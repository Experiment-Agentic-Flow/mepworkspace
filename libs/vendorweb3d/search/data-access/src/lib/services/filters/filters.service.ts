import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { Observable } from 'rxjs';
import { Filters } from '@hcworkspace/vendorweb3d/search/model';

@Injectable({
  providedIn: 'root',
})
export class FiltersService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getFilters(): Observable<Filters> {
    return this.httpClient.get<Filters>(`${this.baseUri}/filters`);
  }
}
