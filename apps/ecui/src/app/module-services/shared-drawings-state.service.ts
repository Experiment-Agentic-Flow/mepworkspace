import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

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
  enableTrimbleConnectProjects$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse> = this.projectsFacade.selectedProject$;
  filesAndFolders$ = this.projectsFacade.filesAndFolders$;
  documentManagerRouteLink = undefined;

  constructor(
    // private takeoffService: TakeoffService,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private annotationsFacade: AnnotationsFacade,
    private graphicalTakeoffFacade: GraphicalTakeoffFacade,
    private estimatesFacade: EstimatesFacade,
    private exportService: ExportService,
    private projectsFacade: ProjectsFacade,
    private router: Router
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    let estimateId = this.router.getCurrentNavigation()?.extractedUrl?.queryParams?.estimateId;
    this.selectedEstimateId$ = estimateId ? of(estimateId) : this.estimatesFacade.selectedEstimateId$;

    this.selectedEstimate$ = estimateId
      ? this.estimatesFacade.allEstimates$.pipe(
          map((estimates) => estimates.find((estimate) => estimate.id === estimateId))
        )
      : this.estimatesFacade.seletedEstimate$;

    this.featureFlags$ = this.licenseFacade.featureFlagData$;
    this.featureServerlessConversion$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_ServerlessConversion)
    );
    this.isMetric$ = of(false);

    this.enableOrganizeDrawings$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_OrganizeDrawings || environmentFeatures.organizeDrawings)
    );

    this.enableTrimbleConnectProjects$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.LC_TrimbleConnectProjects)
    );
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
    this.graphicalTakeoffFacade.updateScale(drawingId, scaleMultiplierRatio);
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  exportDrawings(drawingIds: string[], estimateName: string): Promise<void> {
    return this.exportService.exportDrawings(drawingIds, estimateName);
  }

  saveEstimate(estimate: MEPEstimateDto) {
    // this.estimatesFacade.updateEstimate(estimate);
  }

  loadEstimate(id: string) {
    //this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    // this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  getProject(projectId: string) {
    this.projectsFacade.getProject(projectId);
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }
}
