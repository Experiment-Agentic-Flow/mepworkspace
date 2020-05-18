import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { HttpClient } from '@angular/common/http';
import { SummaryConfig } from '../config/summary.config';
import { LogsFacade } from '@hcworkspace/logger';
import { MantaEmailRequestModel } from '@hcworkspace/share';

@Injectable()
export class SummaryService {
  constructor(
    private summaryConfig: SummaryConfig,
    private httpClient: HttpClient,
    private logsFacade: LogsFacade,
    private translocoService: TranslocoService
  ) {}

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummary(id: string): Observable<TakeoffSummary> {
    return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/${id}`);
  }

  putSummary(summary: TakeoffSummary): Observable<TakeoffSummary> {
    return this.httpClient.put<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/${summary.id}`, summary);
  }

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel): Observable<TakeoffSummary> {
    return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}`, mantaEmailRequestModel, {
      params: { culture: this.translocoService.getActiveLang() }
    });
  }
}
