import { CompanySettings, DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { WbsTreeResponse } from "@hcworkspace/hcui/wbs/data-access";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { Estimate } from "@hcworkspace/shared/estimating/estimates/model";
import { WbsRegion } from "libs/hcui/wbs/data-access/src/lib/models/wbsRegion";
import { Observable } from "rxjs";

export abstract class TypicalsStateService {
    abstract estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
    abstract selectedEstimate$: Observable<Estimate>;
    abstract companySettings$: Observable<CompanySettings>;
    abstract featureHvacIndustry$: Observable<boolean>;
    abstract getCompanyCategoriesWithoutTier(region: WbsRegion, companyIndustries?: DiscriminatorIndustry[]): Observable<WbsTreeResponse[]>;
}