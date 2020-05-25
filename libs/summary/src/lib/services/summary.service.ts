import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { HttpClient } from '@angular/common/http';
import { SummaryConfig } from '../config/summary.config';
import { LogsFacade } from '@hcworkspace/logger';
import { MantaEmailRequestModel } from '@hcworkspace/share';
import { Region } from '@hcworkspace/data-models/estimate-models';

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

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel, regionData: Region): Observable<TakeoffSummary> {
    return this.httpClient.post<TakeoffSummary>(
      `${this.summaryConfig.summaryV2_URI}?${this.buildCultureQueryString(regionData)}`,
      mantaEmailRequestModel
    );
  }

  private buildCultureQueryString(regionData: Region): string {
    const uiCulture = this.translocoService.getActiveLang();
    let specificCulture = uiCulture;

    //includes the culture and the region
    if (regionData === 'CH' && (uiCulture === 'de' || uiCulture === 'fr')) {
      specificCulture = uiCulture + '-' + regionData;
    }

    const cultureQueryStrings = encodeURI('culture=' + specificCulture) + '&' + encodeURI('ui-culture=' + uiCulture);
    return cultureQueryStrings;
  }
}
