import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SummaryDataAccessConfig } from '../config/summary.config';
import { PublishItemsForContentProcurementPostModel } from '../models/publish-items-for-content-procurement-post.model';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  constructor(private summaryConfig: SummaryDataAccessConfig, private httpClient: HttpClient) {}

  publishItemsForContentProcurement(projectId: string, estimateId: string, estimateName: string): Observable<string> {
    const publishItemsForContentProcurementObject: PublishItemsForContentProcurementPostModel =
      new PublishItemsForContentProcurementPostModel();
    publishItemsForContentProcurementObject.projectId = projectId;
    publishItemsForContentProcurementObject.estimateId = estimateId;
    publishItemsForContentProcurementObject.name = estimateName;
    publishItemsForContentProcurementObject.sourceType = 'EstimationMEP';

    return this.httpClient.post<string>(
      `${this.summaryConfig.contentProcurementManagerURI}/createbom`,
      publishItemsForContentProcurementObject
    );
  }
}
