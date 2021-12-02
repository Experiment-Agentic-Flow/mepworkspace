import { CompanySettings, MeasurementUnits, Region } from '@hcworkspace/data-models/estimate-models';
import { McaaAuthDetails } from '@hcworkspace/hcui/mcaa/data-access';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { FeatureToggleData } from "@hcworkspace/shared/feature-flags/model";
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isUkLicense$: Observable<boolean>;
  abstract isCHLicense$: Observable<boolean>;
  abstract featureMCAALabor$: Observable<boolean>;
  abstract isEUContent$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract featureProjects$: Observable<boolean>;
  abstract region$: Observable<Region>;
  abstract mcaaAuthDetails$: Observable<McaaAuthDetails>;
  abstract isAuthenticated$: Observable<boolean>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract userName$: Observable<string>;
  abstract regionLocales: Record<Region, string>;
  abstract allDrawings$: Observable<Drawing[]>;
  abstract estimateWbsReferenceTrees$?: Observable<WbsReferenceData[]>;
  abstract defaultMeasurementUnits$: Observable<MeasurementUnits>;
  abstract selectedProjectId$: Observable<string>;
  abstract allUserProjects$: Observable<any>;
  abstract isFeatureProWbsEnabled$: Observable<boolean>;
  abstract featureCreateJobs$: Observable<boolean>;
  abstract applicationId$: Observable<string>;
  abstract resetLastUserWbsNode();
  abstract setProjectId(projectId: string);
  abstract resetUsedWorkBreakdowns();
}
