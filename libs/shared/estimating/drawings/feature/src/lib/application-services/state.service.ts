import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';

export abstract class StateService {
  abstract enableTrimbleConnectProjects$: Observable<boolean>;
  
  /** @example "/attachments" */
  abstract documentManagerRouteLink: string;

  abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
  abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
  abstract clearSession();
  abstract canDeleteDrawing(id: string): Observable<boolean>;
  abstract exportDrawings(drawingIds: string[], estimateName: string): Promise<void>;
  abstract saveEstimate(estimate);
  abstract selectEstimate(id: string);
  abstract selectPhysicalDrawing(drawingId: string);
  abstract getProject(projectId: string);
  abstract getFilesAndFolders();
}
