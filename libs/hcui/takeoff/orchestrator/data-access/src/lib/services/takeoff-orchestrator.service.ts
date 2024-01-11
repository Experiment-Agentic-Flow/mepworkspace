import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Guid } from 'guid-typescript';
import { TakeoffOrchestratorConfig } from '../config/takeoff-orchestrator.config';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorService {
  constructor(
    @Inject(TakeoffOrchestratorConfig) private takeoffOrchestratorConfig: TakeoffOrchestratorConfig,
    private httpClient: HttpClient
  ) {}

  createLineItemsAnotations(lineItems: EstimateLineItem[], annotationGroup: AnnotationGroup) {
    const request = {
      correlationId: Guid.create().toString(),
      estimateLineItemViews: lineItems,
      annotationDomain: annotationGroup,
    };

    return this.httpClient.post<any>(this.takeoffOrchestratorConfig.takeoffOrchestratorURI, request);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string }) {
    const request = {
      ...unlinkItem,
      correlationId: Guid.create().toString(),
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorConfig.takeoffOrchestratorURI}/unlink`, request);
  }

  linkLineItemAnnotation(linkItem: { 
    estimateLineItemId: string, 
    annotationGroupId: string, 
    estimateId: string,
    count: number, 
    length: number,
    itemDescription: string,
    annotationSourceName: string 
  }
    ) {

    const request = {
      ...linkItem,
      correlationId: Guid.create().toString()
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorConfig.takeoffOrchestratorURI}/link`, request);
  }

  deleteTakeoff(deleteItem: { estimateLineItemIdList: string[], annotationGroupId: string, estimateId: string }) {
    const request = {
      ...deleteItem,
      correlationId: Guid.create().toString()
    }
    return this.httpClient.post<any>(`${this.takeoffOrchestratorConfig.takeoffOrchestratorURI}/delete`, request);
  }
}
