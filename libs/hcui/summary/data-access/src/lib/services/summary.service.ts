import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { SummaryDataAccessConfig } from "../config/summary.config";
import { CompositeObjectPutModel } from '../models/composite-object-put-model';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { CompositeObjectGetModel } from '../models/composite-object-get-model';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { MantaEmailRequestModel } from "../models/send-quote.model";
import { TakeoffSummary } from "../models/takeoff-summary.model";

@Injectable({
  providedIn: 'root'
})
export class SummaryService {

  constructor(
    private summaryConfig: SummaryDataAccessConfig,
    private httpClient: HttpClient
  ) {}

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummaryWithDrawings(drawingList: Drawing[], estimate: Estimate): Observable<TakeoffSummary> {
    const compositeObject: CompositeObjectGetModel = new CompositeObjectGetModel();
    compositeObject.estimate = estimate;
    compositeObject.drawingList = drawingList;
    return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/summaryget`, compositeObject,  { headers: { "No-Toast-On-Error" : "true" }});
  }

  putSummaryWithDrawings(summary: TakeoffSummary, drawingList: Drawing[], estmate: Estimate): Observable<TakeoffSummary> {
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

