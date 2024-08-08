import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { delay, Observable } from 'rxjs';
import { IMPORT_ITEMS_BASE_URI } from '@hcworkspace/shared/estimating/item-library/tokens';

@Injectable({
  providedIn: 'root',
})
export class ImportItemsService {
  constructor(@Inject(IMPORT_ITEMS_BASE_URI) private importItemsBaseURI, private httpClient: HttpClient) {}

  startImport(requestId: string): Observable<string> {
    return this.httpClient.get<string>(`${this.importItemsBaseURI}/startImport/${requestId}`);
  }

  confirmImport(requestId: string): Observable<any> {
    const body = { requestId };
    return this.httpClient.post(`${this.importItemsBaseURI}/confirmImport`, body).pipe(delay(1000));
  }
}
