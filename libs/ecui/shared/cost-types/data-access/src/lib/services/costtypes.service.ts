import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

// DEV: If you change any signature of the CRUD methods, please sync it up with the local CosttypeService mocks (in specs)
@Injectable({
  providedIn: 'root',
})
export class CosttypeService {
  costtypes: Array<CostTypeDto> = [];

  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    this.apiUri = `${env.costLibraryURI}/costtypes`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getAllCostTypes(): Observable<CostTypeDto[]> {
    return this.http.get<CostTypeDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  // Duplicate
  duplicateCostType(id: string): Observable<CostTypeDto> {
    return this.http.post<CostTypeDto>(this.getApiUri(`${id}/duplicate`), undefined, { headers: this.getHeaders() });
  }

  // Revert exisitng Cost Type when in use
  getExisitingCostTypeData(newCostTypeText: string, currentTypeId?: string): Observable<CostTypeDto> {
    // checking not equal null default it will check undefined also
    const requestTarget = currentTypeId
      ? `ValidateCostTypeChange/${newCostTypeText}/${currentTypeId}`
      : `ValidateCostTypeChange/${newCostTypeText}`;
    return this.http.get<CostTypeDto>(this.getApiUri(requestTarget), { headers: this.getHeaders() });
  }

  // Hard delete current CT when reverting existing CT
  hardDeleteCostType(id: string): Observable<CostTypeDto> {
    return this.http.delete<CostTypeDto>(this.getApiUri(`${id}/hard`), { headers: this.getHeaders() });
  }

  add(value: CostTypeDto): Observable<CostTypeDto> {
    return this.http.post<CostTypeDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<CostTypeDto> {
    return this.http.patch<CostTypeDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  // For soft-deleted entities: restore upon undo
  restore(id: string): Observable<CostTypeDto> {
    return this.http.get<CostTypeDto>(this.getApiUri(`${id}/restore`), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
