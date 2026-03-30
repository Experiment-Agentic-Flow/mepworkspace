import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ManufacturerResponse } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ManufacturersService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getManufacturers(searchText = ''): Observable<ManufacturerResponse> {
    return this.httpClient.get<ManufacturerResponse>(`${this.baseUri}/Manufacturers`, {
      params: { pageNumber: 1, pageSize: 100, searchText: searchText },
    });
  }
}
