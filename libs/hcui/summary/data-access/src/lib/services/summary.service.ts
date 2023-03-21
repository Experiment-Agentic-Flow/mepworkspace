import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CompositeObjectPutModel } from '../models/composite-object-put-model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CompositeObjectGetModel } from '../models/composite-object-get-model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MantaEmailRequestModel } from '../models/send-quote.model';
import { TakeoffSummary } from '../models/takeoff-summary.model';
import { SummaryConfigService } from '../config/summary-config.service';
import { ISummaryDataAccessConfig } from '../config/summary.config';

@Injectable({
  providedIn: 'root',
})
export class SummaryService {
  summaryConfig: ISummaryDataAccessConfig;
  constructor(@Inject(SummaryConfigService) private summaryConfigService: SummaryConfigService, private httpClient: HttpClient) {
    this.summaryConfig = this.summaryConfigService.serviceConfig;
  }

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummaryWithDrawings(drawingList: Drawing[], estimate: Estimate): Observable<TakeoffSummary> {
    const compositeObject: CompositeObjectGetModel = new CompositeObjectGetModel();
    compositeObject.estimate = estimate;
    compositeObject.drawingList = drawingList;
    return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/summaryget`, compositeObject);
  }

  putSummaryWithDrawings(
    summary: TakeoffSummary,
    drawingList: Drawing[],
    estmate: Estimate
  ): Observable<TakeoffSummary> {
    const compositeObject: CompositeObjectPutModel = new CompositeObjectPutModel();
    compositeObject.estimate = estmate;
    compositeObject.takeoffSummary = summary;
    compositeObject.drawingList = drawingList;
    return this.httpClient.put<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}`, compositeObject);
  }

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel): Observable<TakeoffSummary> {
    return this.httpClient.post<TakeoffSummary>(
      `${this.summaryConfig.summaryV2_URI}/vendorquote`,
      mantaEmailRequestModel
    );
  }
}
