import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

export abstract class StateService {
  abstract customerId$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract filesAndFolders$: Observable<FSObject[]>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract documentManagerRouteLink: string;
  abstract model3DProperties$: Observable<PropertyInfo[]>;


  abstract getFilesAndFolders();
}
