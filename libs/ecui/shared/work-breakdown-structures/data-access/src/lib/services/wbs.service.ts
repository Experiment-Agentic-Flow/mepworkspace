import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { WbsItemDto } from '../models/dto/wbsitem';
import { Observable } from 'rxjs';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { JsonPatch, PaginatedRequestHandler } from '@hcworkspace/ecui/utils-common';
import { WbsEstimateIntersectDto } from '../models/dto/wbs-estimate-intersect';
import { PageResponseTrimbleApiStandards } from '@hcworkspace/ecui/utils-common-model';

@Injectable({
  providedIn: 'root',
})
export class WbsService {
  public concurrencyLimit: number = 5; // Define how many HTTP requests to run concurrently
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(WorkBreakdownStructuresConfig) public env: WorkBreakdownStructuresConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    // wbs is from the prefix of controller name, WorkBreakDownsController
    this.apiUri = `${env.wbsURI}/workbreakdowns`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  add(value: WbsItemDto): Observable<WbsItemDto> {
    return this.http.post<WbsItemDto>(this.getApiUri(''), value, { headers: this.getHeaders() });
  }

  update(id: string, patch: JsonPatch): Observable<WbsItemDto> {
    return this.http.patch<WbsItemDto>(this.getApiUri(id), patch.items, { headers: this.getHeaders() });
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri(id), { headers: this.getHeaders() });
  }

  getWbsItems(): Observable<WbsItemDto[]> {
    return PaginatedRequestHandler.fetchAllPagesWbs({
      fetchPage: (pageIndex, pageSize) => this.getWbsItemsPage(pageIndex, pageSize),
      concurrencyLimit: this.concurrencyLimit,
    });
  }

  private getWbsItemsPage(
    pageIndex: number,
    pageSize: number
  ): Observable<PageResponseTrimbleApiStandards<WbsItemDto>> {
    return this.http.get<PageResponseTrimbleApiStandards<WbsItemDto>>(
      this.getApiUri(`paginated?pageIndex=${pageIndex}&pageSize=${pageSize}`),
      { headers: this.getHeaders() }
    );
  }

  getAllWbsEstimateIntersects(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
    return this.http.get<WbsEstimateIntersectDto[]>(this.getApiUri(`getweis/${estimateId}`), {
      headers: this.getHeaders(),
    });
  }

  batchAdd(wbsItems: WbsItemDto[]): Observable<WbsItemDto[]> {
    return this.http.post<WbsItemDto[]>(this.getApiUri('batchadd'), wbsItems, { headers: this.getHeaders() });
  }

  addOrUpdateWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<WbsEstimateIntersectDto[]> {
    return this.http.post<WbsEstimateIntersectDto[]>(this.getApiUri('addweis'), records, { headers: this.getHeaders() });
  }

  deleteWbsEstimateIntersects(records: WbsEstimateIntersectDto[]): Observable<boolean> {
    return this.http.post<boolean>(this.getApiUri('deleteweis'), records, { headers: this.getHeaders() });
  }

  // Delete an estimate's intersects, incl. those of estimate WBSes
  deleteIntersectsByEstimate(estimateId: string): Observable<boolean> {
    return this.http.get<boolean>(this.getApiUri(`deleteweis_estimate/${estimateId}`), { headers: this.getHeaders() });
  }

  // Restore an estimate's deleted intersects upon undo
  restoreIntersectsByEstimate(estimateId: string): Observable<WbsEstimateIntersectDto[]> {
    return this.http.get<WbsEstimateIntersectDto[]>(this.getApiUri(`restoreweis_estimate/${estimateId}`), {
      headers: this.getHeaders(),
    });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
