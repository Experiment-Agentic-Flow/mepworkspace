import { Observable, throwError } from "rxjs";
import { Injectable } from "@angular/core";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpClient } from "@angular/common/http";
import { SummaryConfig } from "../config/summary.config";
import { LuckinsItemPriceUpdate } from "@hcworkspace/content-data";
import { LogsFacade } from "@hcworkspace/logger";
import { catchError } from "rxjs/operators";

@Injectable()
export class SummaryService {

  private useV2: boolean = this.summaryConfig.useTakeoffV2;

  constructor(private summaryConfig: SummaryConfig, private httpClient: HttpClient,
    private logsFacade: LogsFacade) { }

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  applyPricingUpdatesForLuckinsItems(estimateId: string, priceUpdates: LuckinsItemPriceUpdate[]): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`, priceUpdates)
      .pipe(catchError(error => this.handleError('apply pricing updates for Luckins items', error)));
  }

  getSummary(id: string): Observable<TakeoffSummary> {
    if (this.useV2) {
      return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/${id}`);
    }
    else {
      return this.httpClient.get<TakeoffSummary>(`${this.summaryConfig.summaryURI}/${id}`);
    }
  }

  putSummary(summary: TakeoffSummary): Observable<void> {
    if (this.useV2) {
      return this.httpClient.put<void>(`${this.summaryConfig.summaryV2_URI}/${summary.id}`, summary);
    }
    else {
      return this.httpClient.put<void>(`${this.summaryConfig.summaryURI}/${summary.id}`, summary);
    }
  }

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }
}
