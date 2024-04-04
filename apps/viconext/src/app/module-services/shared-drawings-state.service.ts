import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MockService } from '../services/mock.service';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(false);
  enableReordering$: Observable<boolean> = of(false);
  userId$: Observable<string>;
  accessToken$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  featureFlags$: Observable<any>;
  selectedEstimate$: Observable<Estimate>;
  selectedEstimateLoaded$: Observable<boolean>;
  // isSelectedEstimateImperial$: Observable<boolean>;
  selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  selectedPhysicalDrawingId$: Observable<string>;
  isMetric$: Observable<boolean>;
  enableTrimbleConnectProjects$ = of(false);
  selectedProject$: Observable<ProjectResponse> = of(<any>{});
  filesAndFolders$ = of([]);
  documentManagerRouteLink = undefined;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private exportService: ExportService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mockService: MockService,
  ) {
    super();
    //const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    this.selectedEstimateId$ = of(this.mockService.selectEstimate().id);

    this.selectedEstimate$ = of(<Estimate>{});

     this.selectedEstimateLoaded$ = of(true);
    this.featureFlags$ =of({});
    this.physicalDrawings$ = of(<PhysicalDrawing[]>[]);
    // this.isSelectedEstimateImperial$ = of(false);
    this.selectedPhysicalDrawing$ = of(<PhysicalDrawing>{});
    this.selectedPhysicalDrawingId$ = of(this.mockService.loadDrawings()[0].id);
    this.isMetric$ = of(false);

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

  selectEstimate(id: string) {
    //this.estimatesFacade.selectEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
   //  this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  getProject(projectId: string) {}

  getFilesAndFolders() {}
}
