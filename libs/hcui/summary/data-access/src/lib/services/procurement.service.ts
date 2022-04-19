import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { PublishItemsForContentProcurement } from '../models/publish-items-for-content-procurement.model';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { PricedItemsComponent } from '@hcworkspace/hcui/summary/feature';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  constructor(private summaryConfig: SummaryDataAccessConfig, private httpClient: HttpClient, pricedItemsComponent: PricedItemsComponent) {
    console.log(pricedItemsComponent); //!MW!
  }

  publishItemsForContentProcurement(projectId: string, estimateId: string, estimateName: string): Observable<PublishItemsForContentProcurementResponse> {
    const publishItemsForContentProcurement = <PublishItemsForContentProcurement>{
      projectId,
      estimateId,
      name: estimateName,
      sourceType: 'MEP',
    };

    return this.httpClient.post<PublishItemsForContentProcurementResponse>(
      `${this.summaryConfig.contentProcurementManagerURI}/createbom`,
      publishItemsForContentProcurement
    );
  }
}
