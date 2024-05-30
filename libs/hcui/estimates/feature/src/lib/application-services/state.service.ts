import { CompanySettings, Region } from '@hcworkspace/data-models/estimate-models';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract featureMCAALabor$: Observable<boolean>;
  abstract featureNECALabor$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract region$: Observable<Region>;
  abstract mcaaAuthDetails$: Observable<McaaAuthDetails>;
  abstract isAuthenticated$: Observable<boolean>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract userName$: Observable<string>;
  abstract regionLocales: Record<Region, string>;
  abstract allActiveDrawings$: Observable<Drawing[]>;
  abstract estimateWbsReferenceTrees$?: Observable<WbsReferenceData[]>;
  abstract selectedProjectId$: Observable<string>;
  abstract allUserProjects$: Observable<any>;
  abstract isProjectsLoaded$: Observable<boolean>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract userId$: Observable<string>;
  abstract trimbleConnectLicenseId$: Observable<string>;
  abstract featureEstimateLevelWBS$: Observable<boolean>;
  abstract setProjectId(projectId: string);
  abstract loadCustomerProjects();
  abstract customerForest$: Observable<string>;
}
