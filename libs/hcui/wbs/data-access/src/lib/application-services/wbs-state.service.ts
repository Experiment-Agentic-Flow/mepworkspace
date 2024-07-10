import { Observable } from 'rxjs';
import { CompanySettings, DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
export abstract class WbsStateService {
  abstract accessToken$: Observable<string>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract estimateRegion$: Observable<Region>;
  abstract estimateIndustry$: Observable<DiscriminatorIndustry>;
  abstract featureProFixedWBS$: Observable<boolean>;
  abstract featureHvacIndustry$: Observable<boolean>;
  abstract estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  abstract featureNewCompanyWBSPage$: Observable<boolean>;
  abstract featureEstimateLevelWBS$: Observable<boolean>;
}
