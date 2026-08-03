import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { EstimatesConfig } from '../config/estimate.config';
import { Observable } from 'rxjs';
import { TotalsPageItemDto } from '@hcworkspace/ecui/shared/estimates/feature';

@Injectable({
  providedIn: 'root',
})
export class EstimateTotalsService {
  private readonly apiUri: string;
  private headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept-Language': 'en-US' });

  constructor(
    private readonly http: HttpClient,
    @Inject(EstimatesConfig) public env: EstimatesConfig
  ) {
    this.apiUri = `${env.estimateTotalsURI}/estimatetotals`;
  }

  private getHeaders(): HttpHeaders {
    const languageId = localStorage.getItem('languageId');
    if (languageId) {
      this.headers = this.headers.set('Accept-Language', languageId);
    }
    return this.headers;
  }

  // Create an Estimate Total item
  createEstimateTotals(totalsPageItemDto: TotalsPageItemDto): Observable<TotalsPageItemDto> {
    return this.http.post<TotalsPageItemDto>(this.getApiUri('Create'), totalsPageItemDto, {
      headers: this.getHeaders(),
    });
  }

  // Delete an Estimate Total item
  deleteEstimateTotalsById(totalsPageItemId: string): Observable<boolean> {
    return this.http.delete<boolean>(this.getApiUri('Delete/' + totalsPageItemId), { headers: this.getHeaders() });
  }

  // Get all estimate total items specific to a estimate
  getEstimateTotalsByEstimateId(estimateId: string): Observable<TotalsPageItemDto[]> {
    return this.http.get<TotalsPageItemDto[]>(this.getApiUri('Estimate/' + estimateId), { headers: this.getHeaders() });
  }

  // Update an Estimate Total item
  updateEstimateTotalsById(totalsPageItemDto: TotalsPageItemDto): Observable<boolean> {
    return this.http.put<boolean>(this.getApiUri('Update'), totalsPageItemDto, { headers: this.getHeaders() });
  }

  // Update multiple TotalsPageItems
  batchUpdateTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]): Observable<number> {
    return this.http.put<number>(this.getApiUri('batchupdate'), totalsPageItemDtos, { headers: this.getHeaders() });
  }

  // Add multiple TotalsPageItems
  batchAddTotalsPageItems(totalsPageItemDtos: TotalsPageItemDto[]): Observable<number> {
    return this.http.post<number>(this.getApiUri('batchadd'), totalsPageItemDtos, { headers: this.getHeaders() });
  }

  // Delete multiple TotalsPageItems
  batchDeleteTotalsPageItemsByIds(ids: string[]): Observable<number> {
    return this.http.post<number>(this.getApiUri('batchdelete'), ids, { headers: this.getHeaders() });
  }

  private getApiUri(requestTarget: string): string {
    return `${this.apiUri}/${requestTarget}`;
  }
}
