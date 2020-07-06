import { Drawing } from './../../../../drawings/src/lib/models/drawing-model';
import { Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { TakeoffSummary } from "../models/takeoff-summary.model";
import { HttpClient } from "@angular/common/http";
import { SummaryConfig } from "../config/summary.config";
import { MantaEmailRequestModel } from "@hcworkspace/share";
import { CompositeObjectPutModel } from '../models/composite-object-put-model';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { CompositeObjectGetModel } from '../models/composite-object-get-model';

@Injectable()
export class SummaryService {
 
  constructor(
    private summaryConfig: SummaryConfig,
    private httpClient: HttpClient,
    private translocoService: TranslocoService
  ) {}

  applyPricingUpdate(estimateId: string): Observable<boolean> {
    return this.httpClient.get<any>(`${this.summaryConfig.pricingUpdateURI}/PriceUpdate/${estimateId}`);
  }

  getSummaryWithDrawings(drawingList: Drawing[], estimate: Estimate): Observable<TakeoffSummary> {
    var compositeObject: CompositeObjectGetModel = new CompositeObjectGetModel();
    compositeObject.estimate = estimate;
    compositeObject.drawingList = drawingList;
    return this.httpClient.post<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}/summaryget`, compositeObject);  
  }

  putSummaryWithDrawings(summary: TakeoffSummary, drawingList: Drawing[], estmate: Estimate): Observable<TakeoffSummary> {     
   var compositeObject: CompositeObjectPutModel = new CompositeObjectPutModel();
   compositeObject.estimate = estmate;
   compositeObject.takeoffSummary = summary;
   compositeObject.drawingList = drawingList;
   return this.httpClient.put<TakeoffSummary>(`${this.summaryConfig.summaryV2_URI}`, compositeObject);
  }

  postVendorQuote(mantaEmailRequestModel: MantaEmailRequestModel, regionData: Region): Observable<TakeoffSummary> {
    return this.httpClient.post<TakeoffSummary>(
      `${this.summaryConfig.summaryV2_URI}/vendorquote?${this.buildCultureQueryString(regionData)}`,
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

    const cultureQueryStrings = `${encodeURI('culture=' + specificCulture)}&${encodeURI('ui-culture=' + uiCulture)}`;
    return cultureQueryStrings;
  }
}

