import { CompanySettings, Region } from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Observable } from 'rxjs';
export abstract class WbsStateService {
  abstract accessToken$: Observable<string>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract estimateRegion$: Observable<Region>;
  abstract estimateIndustry$: Observable<Industry>;
  abstract estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
}
