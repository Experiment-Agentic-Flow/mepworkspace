import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributorSummary } from '../models/responses/distributor-summary.model';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';
import { SearchDistributorBranches } from '../models/requests/search-distributor-branches.model';
import { CompanySearchResults } from '../models/responses/company-search-results.model';
import { CompanySummary } from '../models/responses/company-summary.model';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { CompanyDetail } from '../models/responses/company-detail.model';

@Injectable({ providedIn: 'root' })
export class AdminAssistStateService {
    sourcingReportsUrl: string;
    userName$: Observable<string>;
    isLoadCompanyDetailFailure$: Observable<void>;
    isLoadDistributorSummaryFailure$: Observable<void>;
    isSearchDistributorBranchesFailure$: Observable<void>;
    companyDetail$ : Observable<CompanyDetail>;
    distributorSummary$: Observable<DistributorSummary>;
    companySearchRequest$: Observable<SearchDistributorBranches>;
    companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;

    constructor(
      private adminAssistFacade: AdminAssistFacade, 
      private mepAuthenticationFacade: MepAuthenticateFacade, 
      private loginOrchestrationFacade: LoginOrchestrationFacade) {
        this.userName$ = this.mepAuthenticationFacade.userName$;
        this.companyDetail$ = this.adminAssistFacade.companyDetail$;
        this.distributorSummary$ = this.adminAssistFacade.distributorSummary$;
        this.companySearchRequest$ = this.adminAssistFacade.companySearchRequest$;
        this.companySearchResults$ = this.adminAssistFacade.companySearchResults$;
        this.isLoadCompanyDetailFailure$ = this.adminAssistFacade.isLoadCompanyDetailFailure$;
        this.isLoadDistributorSummaryFailure$ = this.adminAssistFacade.isLoadDistributorSummaryFailure$;
        this.isSearchDistributorBranchesFailure$ = this.adminAssistFacade.isSearchDistributorBranchesFailure$;
        this.sourcingReportsUrl = env.environment.sourcingReportsUrl;
    }

    resetSearchResultsCache() {
      this.adminAssistFacade.resetSearchResultsCache();
    }

    getUserProfile() {
      this.loginOrchestrationFacade.getUserProfile();
    }

    getCompanyDetail(companyId: string) {
      this.adminAssistFacade.getCompanyDetail(companyId);
    }

    getDistributorSummary() {
      this.adminAssistFacade.getDistributorSummary();
    }

    searchDistributorBranches(request: SearchDistributorBranches) {
      this.adminAssistFacade.searchDistributorBranches(request);
    }
}