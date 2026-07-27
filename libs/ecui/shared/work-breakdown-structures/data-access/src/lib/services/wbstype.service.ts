import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { WbsTypeDto } from '../models/dto/wbstype';
import { Observable } from 'rxjs';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

@Injectable({
  providedIn: 'root',
})
export class WbsTypeService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbstypes is from the prefix of controller name, WbsTypesController
    this.apiUri = `${env.wbsURI}/wbstypes`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  getWbsTypes(): Observable<WbsTypeDto[]> {
    return this.http.get<WbsTypeDto[]>(this.getApiUri(''), { headers: this.getHeaders() });
  }

  addHierarchy(wbsType: WbsTypeDto[]): Observable<WbsTypeDto[]> {
    return this.http.post<WbsTypeDto[]>(this.getApiUri('addhierarchy'), wbsType, { headers: this.getHeaders() });
  }

  getWbsTypesByRootWorkBreakDownTypeId(rootWorkBreakDownTypeId: string): Observable<WbsTypeDto[]> {
    return this.http.get<WbsTypeDto[]>(this.getApiUri(`${rootWorkBreakDownTypeId}/hierarchy`), {
      headers: this.getHeaders(),
    });
  }

  importItems(rootWorkBreakDownTypeId: string, formData: FormData): Observable<boolean> {
    // Clear Content-Type so the browser sets multipart/form-data (incl. boundary)
    const headers = new HttpHeaders({ 'Accept-Language': localStorage.getItem('languageId') });
    return this.http.post<boolean>(this.getApiUri(`${rootWorkBreakDownTypeId}/import`), formData, { headers });
  }

  update(id: string, patch: JsonPatch): Observable<WbsTypeDto> {
    return this.http.patch<WbsTypeDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
