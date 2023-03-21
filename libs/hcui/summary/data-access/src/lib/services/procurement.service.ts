import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ISummaryDataAccessConfig } from '../config/summary.config';
import { PublishItemsForContentProcurement } from '../models/publish-items-for-content-procurement.model';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { SummaryConfigService } from '../config/summary-config.service';

@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  summaryConfig: ISummaryDataAccessConfig;
  constructor(@Inject(SummaryConfigService) private summaryConfigService: SummaryConfigService, private httpClient: HttpClient) {
    this.summaryConfig = this.summaryConfigService.serviceConfig;
  }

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
