import { Observable } from "rxjs";
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

export abstract class WbsStateService {
    abstract accessToken$: Observable<string>;
    abstract companyRegion$: Observable<string>;
    abstract companyIndustry$: Observable<string>;
    abstract companySettings$: Observable<CompanySettings>;
  }
