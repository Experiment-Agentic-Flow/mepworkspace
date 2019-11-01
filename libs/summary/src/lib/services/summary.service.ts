import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpClient } from "@angular/common/http";
import { SummaryConfig } from "../config/summary.config";
import { VendorView } from "../models/vendor.model";


@Injectable()
export class SummaryService {
  constructor(private summaryConfig: SummaryConfig, private httpClient: HttpClient) { }

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummary(id: string): Observable<TakeoffSummary> {
    return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryURI}/${id}`);
  }

  putSummary(summary: TakeoffSummary): Observable<void> {
    return this.httpClient.put<void>(`${this.summaryConfig.summaryURI}/${summary.id}`, summary);
  }

}