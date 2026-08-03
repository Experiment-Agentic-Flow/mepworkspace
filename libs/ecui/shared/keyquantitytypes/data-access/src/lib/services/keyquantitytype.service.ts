import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { KeyQuantityTypeDto } from '../models/dto/keyquantitytype';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with KeyQuantityTypeServiceStub (in spec)
@Injectable({
  providedIn: 'root',
})
export class KeyQuantityTypeService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    this.apiUri = `${env.costLibraryURI}/keyquantitytypes`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getAllKeyQuantityTypes(): Observable<KeyQuantityTypeDto[]> {
    return this.http.get<KeyQuantityTypeDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  add(value: KeyQuantityTypeDto): Observable<KeyQuantityTypeDto> {
    return this.http.post<KeyQuantityTypeDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<KeyQuantityTypeDto> {
    return this.http.patch<KeyQuantityTypeDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  // Hard delete current KQT when reverting existing KQT
  hardDeleteKeyQuantityType(id: string): Observable<KeyQuantityTypeDto> {
    return this.http.delete<KeyQuantityTypeDto>(this.getApiUri(`${id}/hard`), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
