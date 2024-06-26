import { Observable } from "rxjs";
import { TypicalsStateService } from "@hcworkspace/hcui/typicals/feature";
import { WorkBreakdownTree } from "@hcworkspace/hcui/wbs/model";
import { Injectable } from "@angular/core";
import { HcuiEstimatesFacade } from "@hcworkspace/hcui/estimates/data-access";
import { Estimate } from "@hcworkspace/shared/estimating/estimates/model";
import { CompanySettings, DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { ApplicationSettingsFacade } from "@hcworkspace/shared/application-settings/data-access";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { WbsFacade, WbsTreeResponse } from "@hcworkspace/hcui/wbs/data-access";
import { WbsRegion } from "libs/hcui/wbs/data-access/src/lib/models/wbsRegion";

@Injectable({ providedIn: 'root' })
export class TypicalsStateApiService extends TypicalsStateService {
    estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
    selectedEstimate$: Observable<Estimate>;
    companySettings$: Observable<CompanySettings>;
    featureHvacIndustry$: Observable<boolean>;

    constructor(
        private hcuiEstimatesFacade: HcuiEstimatesFacade,
        private appSettingsFacade: ApplicationSettingsFacade,
        private licenseFacade: LicenseFacade,
        private wbsFacade: WbsFacade
     ){
        super();
        this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
        this.selectedEstimate$ = this.hcuiEstimatesFacade.selectedEstimate$;
        this.companySettings$ = this.appSettingsFacade.applicationSettings$;
        this.featureHvacIndustry$ = this.licenseFacade.featureHvacIndustry$;
    };

    getCompanyCategoriesWithoutTier(region: WbsRegion, companyIndustries: DiscriminatorIndustry[] = []): Observable<WbsTreeResponse[]> {
        return this.wbsFacade.getCompanyCategoriesWithoutTier(region, companyIndustries);
    }
   
}