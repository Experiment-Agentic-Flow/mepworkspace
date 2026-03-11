import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';

export abstract class StateService {
  abstract customerId$: Observable<string>;
  abstract userId$: Observable<string>;
  abstract selectedProject$: Observable<Project>;
  abstract filesAndFolders$: Observable<FSObject[]>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract documentManagerRouteLink: string;
  abstract model3DProperties$: Observable<PropertyInfo[]>;

  abstract getFilesAndFolders();
}
