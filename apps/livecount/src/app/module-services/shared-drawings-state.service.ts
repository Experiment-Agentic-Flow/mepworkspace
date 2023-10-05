import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ROUTE_PATHS } from '../app.constants';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class SharedDrawingsStateService extends StateService {
  enableMultiSelection$: Observable<boolean> = of(true);
  enableReordering$: Observable<boolean> = of(true);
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
  setProjectOnEstimateRoute = ROUTE_PATHS.SET_PROJECT;
  enableOrganizeDrawings$: Observable<boolean>;
  enableTrimbleConnectProjects$: Observable<boolean>;
  selectedProject$: Observable<ProjectResponse> = this.projectsFacade.selectedProject$;
  filesAndFolders$ = this.projectsFacade.filesAndFolders$;
  documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private estimatesFacade: EstimatesFacade,
    private exportService: ExportService,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.selectedEstimate$ = this.estimatesFacade.selectedEstimate$;
    this.selectedEstimateLoaded$ = this.estimatesFacade.selectedEstimateLoaded$;
    this.featureFlags$ = this.licenseFacade.featureFlagData$;
    this.physicalDrawings$ = this.estimatesFacade.selectedEstimatePhysicalDrawings$;
    this.isSelectedEstimateImperial$ = this.estimatesFacade.isSelectedEstimateImperial$;
    this.selectedPhysicalDrawing$ = this.estimatesFacade.selectedPhysicalDrawing$;
    this.selectedPhysicalDrawingId$ = this.estimatesFacade.selectedPhysicalDrawingId$;
    this.featureServerlessConversion$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_ServerlessConversion)
    );
    this.isMetric$ = this.estimatesFacade.isMetric$;
    this.enableOrganizeDrawings$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_OrganizeDrawings || environmentFeatures.organizeDrawings)
    );
    this.enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;
  }

  canDeleteDrawing(id: string): Observable<boolean> {
    // TODO: the takeoffService will be injected on Graphical takeoff component
    //return this.takeoffService.getAllTakeoffRecordsByDrawingId(id).pipe(map(takeoff => takeoff.auditList.length < 1));
    return of(false);
  }

  updateAnnotationsScale(drawingId: string, scaleMultiplierRatio: number) {
    this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplierRatio);
  }

  updateEstimateItemsScale(_drawingId: string, _scaleMultiplierRatio: number) {
    // updateEstimateItemsScale is not implemented in LiveCount;
    // Accubid/CM will be notified of changes as a result of annotations being saved
  }

  clearSession() {
    this.mepAuthenticateFacade.clearSession();
  }

  exportDrawings(drawingIds: string[], estimateName: string): Promise<void> {
    return this.exportService.exportDrawings(drawingIds, estimateName);
  }

  saveEstimate(estimate: Estimate) {
    this.estimatesFacade.editEstimate(estimate);
  }

  loadEstimate(id: string) {
    this.estimatesFacade.loadEstimate(id);
  }

  selectPhysicalDrawing(drawingId: string) {
    this.estimatesFacade.selectPhysicalDrawing(drawingId);
  }

  getProject(projectId: string) {
    this.projectsFacade.getProject(projectId);
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }
}
