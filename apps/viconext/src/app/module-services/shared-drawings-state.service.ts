import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
// import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  userId$: Observable<string>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  featureServerlessConversion$: Observable<boolean>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  isMetric$: Observable<boolean>;
  setProjectOnEstimateRoute = null;
  enableOrganizeDrawings$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse> = this.projectsFacade.selectedProject$;

  constructor(
    private annotationsFacade: AnnotationsFacade,
   // private estimatesFacade: HcuiEstimatesFacade,
    private exportService: ExportService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    this.selectedEstimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");

    this.selectedEstimate$ = of(<Estimate>{});

     this.selectedEstimateLoaded$ = of(true);
    this.featureFlags$ =of({});
    this.physicalDrawings$ = of(<PhysicalDrawing[]>[]);
    this.isSelectedEstimateImperial$ = of(false);
    this.selectedPhysicalDrawing$ = of(<PhysicalDrawing>{});
    this.selectedPhysicalDrawingId$ = of("5802c243-ecc3-4706-a0a0-74c26289364d");
    this.featureServerlessConversion$ = of(false);
    this.isMetric$ = of(false);

    this.enableOrganizeDrawings$ = of(environmentFeatures.organizeDrawings);
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    // TODO: the takeoffService will be injected on Graphical takeoff component
    // return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map((takeoff) => takeoff.auditList.length < 1));
    return of(false);
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number) {
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  exportDrawings(drawingIds: string[], estimateName: string): Promise<void> {
    return this.exportService.exportDrawings(drawingIds, estimateName);
  }

  saveEstimate(estimate: Estimate) {
    // this.estimatesFacade.editEstimate(estimate);
  }

  loadEstimate(id: string) {
    //this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
   //  this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  getProject(projectId: string) {
    this.projectsFacade.getProject(projectId);
  }
}
