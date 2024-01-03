import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PublishItemsForContentProcurement } from '../models/publish-items-for-content-procurement.model';
import { PublishItemsForContentProcurementResponse } from '../models/publish-items-for-content-procurement-response.model';
import { PROCUREMENT_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';
@Injectable({
  providedIn: 'root',
})
export class ProcurementService {
  constructor(
    @Inject(PROCUREMENT_MANAGER_BASE_URI) private procurementManagerBaseURI: string,
    private httpClient: HttpClient
  ) {}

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
      `${this.procurementManagerBaseURI}/v1/bom/createbom`,
      publishItemsForContentProcurement
    );
  }
}
