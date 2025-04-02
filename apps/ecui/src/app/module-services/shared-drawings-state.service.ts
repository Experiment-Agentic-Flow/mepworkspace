import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableTrimbleConnectProjects$ = of(false);
  documentManagerRouteLink = undefined;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private exportService: ExportService,
  ) {
    super();
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    return of(false);
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  exportDrawings(drawingIds: string[], estimateName: string): Promise<void> {
    return this.exportService.exportDrawings(drawingIds, estimateName);
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
    // this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
   }

  saveEstimate(estimate: MEPEstimateDto) {
    // this.estimatesFacade.updateEstimate(estimate);
  }

  selectEstimate(id: string) {
    //this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    // this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  getProject(projectId: string) {
    console.warn(`getProject(${projectId}) is not implemented`);
  }

  getFilesAndFolders() {
    console.warn('getFilesAndFolders is not implemented');
  }
}
