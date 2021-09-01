import { Observable } from 'rxjs';
import { CompanySettings, DiscriminatorIndustry, Region, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';

export abstract class WbsStateService {
  abstract accessToken$: Observable<string>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract estimateRegion$: Observable<Region>;
  abstract estimateIndustry$: Observable<DiscriminatorIndustry>;
  abstract featureProWBS$: Observable<boolean>;
  abstract featureProFixedWBS$: Observable<boolean>;
  abstract estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
}
