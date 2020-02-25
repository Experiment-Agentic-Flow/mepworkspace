import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpClient } from "@angular/common/http";
import { SummaryConfig } from "../config/summary.config";
import { LogsFacade } from "@hcworkspace/logger"
import { MantaEmailRequestModel } from "@hcworkspace/share";

@Injectable()
export class SummaryService {

  private useV2: boolean = this.summaryConfig.useTakeoffV2;

  constructor(private summaryConfig: SummaryConfig, private httpClient: HttpClient,
    private logsFacade: LogsFacade) { }

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummary(id: string): Observable<TakeoffSummary> {
    if (this.useV2) {
      return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/${id}`);
    }
    else {
      return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryURI}/${id}`);
    }
  }

  putSummary(summary: TakeoffSummary): Observable<TakeoffSummary> {
    if (this.useV2) {
      return this.httpClient.put<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/${summary.id}`, summary);
    }
    else {
      return this.httpClient.put<TakeoffSummary>(`${this.summaryConfig.summaryURI}/${summary.id}`, summary);
    }
  }

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel): Observable<TakeoffSummary> {
    if (this.useV2) {

      return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}`, mantaEmailRequestModel);
    }
    else {
      return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryURI}`, mantaEmailRequestModel);
    }
  }
}
