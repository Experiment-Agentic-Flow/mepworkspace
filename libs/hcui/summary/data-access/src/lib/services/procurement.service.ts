import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { PublishItemsForContentProcurement } from '../models/publish-items-for-content-procurement.model';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  constructor(private summaryConfig: SummaryDataAccessConfig, private httpClient: HttpClient) {}

  publishItemsForContentProcurement(
    projectId: string,
    sourceId: string,
    estimateName: string
  ): Observable<PublishItemsForContentProcurementResponse> {
    const publishItemsForContentProcurement = <PublishItemsForContentProcurement>{
      projectId,
      sourceId,
      name: estimateName,
      applicationName: 'EstimationMEP',
    };

    return this.httpClient.post<PublishItemsForContentProcurementResponse>(
      `${this.summaryConfig.contentProcurementManagerURI}/bom/createbom`,
      publishItemsForContentProcurement
    );
  }
}
