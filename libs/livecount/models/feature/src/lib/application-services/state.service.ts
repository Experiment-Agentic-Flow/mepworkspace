import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export abstract class StateService {
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
  abstract customerId$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract filesAndFolders$: Observable<FSObject[]>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract documentManagerRouteLink: string;

  abstract getFilesAndFolders();
}
