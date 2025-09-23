import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EditTypicalRequest, UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { TAKEOFF_ORCHESTRATOR_URI_BASE } from '@hcworkspace/hcui/takeoff/orchestrator/tokens';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Guid } from 'guid-typescript';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

@Injectable({
  providedIn: 'root',
})
export class TakeoffOrchestratorService {
  constructor(
    @Inject(TAKEOFF_ORCHESTRATOR_URI_BASE) private takeoffOrchestratorURI,
    private httpClient: HttpClient
  ) {}

  createAssemblyLineItemAnnotations(
    lineItem: EstimateLineItem,
    annotationGroups: AnnotationGroup[],
    transactionId: string
  ) {
    const request = {
      correlationId: Guid.create().toString(),
      assemblyLineItemView: lineItem,
      annotationGroups: annotationGroups,
      transactionId: transactionId,
    };

    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/assembly-line-item`, request);
  }

  createComponentLineItemsAnnotations(
    lineItems: EstimateLineItem[],
    annotationGroups: AnnotationGroup[],
    transactionId: string
  ) {
    const request = {
      correlationId: Guid.create().toString(),
      componentViews: lineItems,
      annotationGroups: annotationGroups,
      transactionId: transactionId,
    };

    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/component-line-items`, request);
  }

  unlinkLineItemAnnotation(unlinkItem: { estimateLineItemId: string; estimateId: string }, transactionId: string) {
    const request = {
      ...unlinkItem,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/unlink`, request);
  }

  linkLineItemAnnotation(
    linkItem: {
      estimateLineItemId: string;
      measurementId: string;
      estimateId: string;
      count: number;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
      drawingId: string;
    },
    transactionId: string
  ) {
    const request = {
      ...linkItem,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/link`, request);
  }

  deleteTakeoff(
    deleteItems: {
      estimateLineItemIdList: string[];
      annotationGroupIdList: string[];
      estimateId: string;
    },
    transactionId: string
  ) {
    const request = {
      ...deleteItems,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/delete`, request);
  }

  addToRun(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/add-to-run`, request);
  }

  addPoint(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/add-point`, request);
  }

  deleteAnnotations(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/delete-annotations`, request);
  }

  excludeAnnotation(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/exclude-annotation`, request);
  }

  updateWorkspaceScale(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/update-workspace-scale`, request);
  }

  updateTakeoffByScaleChange(
    updateByScaleChange: {
      estimateId: string;
      newScale: Scale;
      drawingId: string;
      scaleMultiplierRatio: number;
    },
    transactionId: string
  ) {
    const request = {
      ...updateByScaleChange,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/change-scale`, request);
  }

  editTypical(editTypicalRequest: EditTypicalRequest, transactionId: string) {
    const request = {
      ...editTypicalRequest,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/edit-typical`, request);
  }

  includeAnnotation(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/include-annotation`, request);
  }

  modifyAnnotations(updateTakeoffInformation: UpdateTakeoffSagaRequest, transactionId: string) {
    const request = {
      ...updateTakeoffInformation,
      correlationId: Guid.create().toString(),
      transactionId: transactionId,
    };
    return this.httpClient.post<any>(`${this.takeoffOrchestratorURI}/modify-annotations`, request);
  }
}
