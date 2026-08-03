import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { FormulaDto } from '@hcworkspace/ecui/shared/formulas/model';
import { Observable } from 'rxjs';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

@Injectable({
  providedIn: 'root',
})
export class FormulaService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(CostLibraryConfig) public env: CostLibraryConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // formulas is from the prefix of controller name, FormulasController
    this.apiUri = `${env.costLibraryURI}/formulas`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getFormulas(): Observable<FormulaDto[]> {
    return this.http.get<FormulaDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  add(value: FormulaDto): Observable<FormulaDto> {
    return this.http.post<FormulaDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<FormulaDto> {
    return this.http.patch<FormulaDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  // For soft-deleted entities: restore upon undo
  restore(id: string): Observable<FormulaDto> {
    return this.http.get<FormulaDto>(this.getApiUri(`${id}/restore`), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
