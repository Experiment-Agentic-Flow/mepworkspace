import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { IMPORT_ITEMS_BASE_URI } from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ImportItemsService {
  constructor(
    @Inject(IMPORT_ITEMS_BASE_URI) private importItemsBaseURI,
    private httpClient: HttpClient
  ) {}

  startImport(requestId: string, columnMappings: Record<string, string>): Observable<{ fileUploadUrl: string }> {
    return this.httpClient.post<any>(`${this.importItemsBaseURI}/startImport`, { requestId, columnMappings });
  }

  confirmImport(requestId: string): Observable<any> {
    return this.httpClient.post(`${this.importItemsBaseURI}/confirmImport`, { requestId });
  }

  cancelImport(requestId: string): Observable<any> {
    return this.httpClient.post(`${this.importItemsBaseURI}/cancelImport`, { requestId });
  }
}
