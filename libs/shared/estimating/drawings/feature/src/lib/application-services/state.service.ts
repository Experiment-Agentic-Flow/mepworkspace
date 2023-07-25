import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';

export abstract class StateService {
  abstract enableMultiSelection$: Observable<boolean>;
  abstract enableReordering$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract accessToken$: Observable<string>;
  abstract selectedEstimateId$: Observable<string>;
  abstract featureFlags$: Observable<any>;
  abstract featureServerlessConversion$: Observable<boolean>;
  abstract selectedEstimateLoaded$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract isSelectedEstimateImperial$: Observable<boolean>;
  abstract physicalDrawings$: Observable<PhysicalDrawing[]>;
  abstract selectedPhysicalDrawing$: Observable<PhysicalDrawing>;
  abstract selectedPhysicalDrawingId$: Observable<string>;
  abstract isMetric$: Observable<boolean>;
  abstract setProjectOnEstimateRoute: string;
  abstract enableOrganizeDrawings$: Observable<boolean>;
  abstract enableTrimbleConnectProjects$: Observable<boolean>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract filesAndFolders$: Observable<FSObject[]>;
  /** @example "/attachments" */
  abstract documentManagerRouteLink: string;

  abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
  abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
  abstract clearSession();
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract exportDrawings(drawingIds: string[], estimateName: string): Promise<void>;
  abstract saveEstimate(estimate);
  abstract loadEstimate(id: string);
  abstract selectPhysicalDrawing(drawingId: string);
  abstract getProject(projectId: string);
  abstract getFilesAndFolders();
}
