import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

@Injectable({
  providedIn: 'root',
})
export class CostCenterService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    this.apiUri = `${env.costLibraryURI}/costcenters`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  add<T>(value: T): Observable<T> {
    return this.http.post<T>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update<T>(id: string, patch: JsonPatch): Observable<T> {
    return this.http.patch<T>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
