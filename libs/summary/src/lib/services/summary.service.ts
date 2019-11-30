import { MantaEmailRequestModel } from './../../../../share/src/lib/models/send-quote.model';
import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpClient } from "@angular/common/http";
import { SummaryConfig } from "../config/summary.config";

@Injectable()
export class SummaryService {

  private useV2: boolean = this.summaryConfig.useTakeoffV2;

  constructor(private summaryConfig: SummaryConfig, private httpClient: HttpClient) { }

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

  putSummary(summary: TakeoffSummary): Observable<void> {
    if (this.useV2) {
      return this.httpClient.put<void>(`${this.summaryConfig.summaryV2_URI}/${summary.id}`, summary);
    }
    else {
      return this.httpClient.put<void>(`${this.summaryConfig.summaryURI}/${summary.id}`, summary);
    }
  }

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel): Observable<boolean> {
   // let idval = "123;"
    return this.httpClient.post<boolean>(`${this.summaryConfig.summaryURI}`, mantaEmailRequestModel);
    //return this.httpClient.put<void>(this.summaryConfig.summaryURI+'/sendemail', mantaEmailRequestModel); }
    // return this.httpClient.put<void>(`${this.summaryConfig.summaryURI}/sendemail/${mantaEmailRequestModel.summary.id}`, mantaEmailRequestModel);
    //return this.httpClient.post<boolean>(`${this.summaryConfig.summaryURI}/sendemail/${mantaEmailRequestModel.summary.id}`, mantaEmailRequestModel.summary.id);
    //return this.httpClient.post<boolean>(this.summaryConfig.summaryURI, "123");
  }
}