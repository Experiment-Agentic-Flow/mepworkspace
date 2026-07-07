import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DistributorSummary } from '../models/admin-assist-service/responses/distributor-summary.model';
import { AdminAssistFacade } from '../+state/admin-assist/admin-assist.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as env from '../../environments/environment';
import { SearchDistributorBranches } from '../models/admin-assist-service/requests/search-distributor-branches.model';
import { ExtractReport } from '../models/admin-assist-service/requests/extract-report.model';
import { CompanySearchResults } from '../models/admin-assist-service/responses/company-search-results.model';
import { CompanySummary } from '../models/admin-assist-service/responses/company-summary.model';
import { LoginOrchestrationFacade } from '../+state/login-orchestration/login-orchestration.facade';
import { CompanyDetail } from '../models/admin-assist-service/responses/company-detail.model';
import { SpinnerFacade } from '../+state/spinner/spinner.facade';
import { ToastMessageConfig } from '../models/shared/toast-message-config.model';
import { ToastMessageFacade } from '../+state/toast-message/toast-message.facade';
import { ErpRegistrationFacade } from '../+state/erp-registration/erp-registration.facade';
import { DistributorErpRegistration } from '../models/erp-registration-service/responses/distributor-erp-registration.model';
import { DistributorOnboardingFacade } from '../+state/distributor-onboarding/distributor-onboarding.facade';
import { CreateIntegration } from '../models/distributor-onboarding-service/requests/create-integration.model';
import { UserProfile } from '../models/admin-assist-service/responses/user-profile.model';
import { IntegratedDistributor } from '../models/admin-assist-service/responses/integrated-distributor.model';
import { IntegratedDistributorsFilters } from '../models/admin-assist-service/responses/integrated-distributors-filter.model';

@Injectable({ providedIn: 'root' })
export class AdminAssistPortalStateService {
    tradeServiceUrl: string;
    showSpinner$: Observable<boolean>;
    sourcingReportsUrl: string;
    userName$: Observable<string>;
    userProfile$: Observable<UserProfile>;
    isAuthenticated$: Observable<boolean>;
    validAuthentication$: Observable<boolean>;
    isCreateIntegrationFailure$: Observable<void>;
    isCreateIntegrationSuccess$: Observable<void>;
    isLoadCompanyDetailFailure$: Observable<void>;
    isLoadDistributorSummaryFailure$: Observable<void>;
    isSearchDistributorBranchesFailure$: Observable<void>;
    isLoadDistributorErpRegistrationFailure$: Observable<void>;
    openCreateIntegrationModal$: Observable<{ company: CompanySummary }>;
    companyDetail$ : Observable<CompanyDetail>;
    distributorSummary$: Observable<DistributorSummary>;
    distributorErpRegistration$: Observable<DistributorErpRegistration>;
    companySearchRequest$: Observable<SearchDistributorBranches>;
    companySearchResults$: Observable<CompanySearchResults<CompanySummary>>;
    integratedDistributorsResults$: Observable<IntegratedDistributor[]>;
    integratedDistributorsFilters$: Observable<IntegratedDistributorsFilters>;
    isExtractReportFailure$: Observable<void>;

    constructor(
      private spinnerFacade: SpinnerFacade,
      private toastMessageFacade: ToastMessageFacade,
      private adminAssistFacade: AdminAssistFacade,
      private erpRegistrationFacade: ErpRegistrationFacade,
      private mepAuthenticationFacade: MepAuthenticateFacade,
      private loginOrchestrationFacade: LoginOrchestrationFacade,
      private distributorOnboardingFacade: DistributorOnboardingFacade) {
        this.showSpinner$ = this.spinnerFacade.showSpinner$;
        this.userName$ = this.mepAuthenticationFacade.userName$;
        this.userProfile$ = this.loginOrchestrationFacade.userProfile$;
        this.isAuthenticated$ = this.mepAuthenticationFacade.isAuthenticated$;
        this.validAuthentication$ = this.mepAuthenticationFacade.validAuthentication$;
        this.companyDetail$ = this.adminAssistFacade.companyDetail$;
        this.distributorSummary$ = this.adminAssistFacade.distributorSummary$;
        this.companySearchRequest$ = this.adminAssistFacade.companySearchRequest$;
        this.companySearchResults$ = this.adminAssistFacade.companySearchResults$;
        this.integratedDistributorsResults$ = this.adminAssistFacade.filteredIntegratedDistributors$;
        this.integratedDistributorsFilters$ = this.adminAssistFacade.integratedDistributorsFilters$;
        this.distributorErpRegistration$ = this.erpRegistrationFacade.distributorErpRegistration$;
        this.isLoadCompanyDetailFailure$ = this.adminAssistFacade.isLoadCompanyDetailFailure$;
        this.isLoadDistributorSummaryFailure$ = this.adminAssistFacade.isLoadDistributorSummaryFailure$;
        this.isSearchDistributorBranchesFailure$ = this.adminAssistFacade.isSearchDistributorBranchesFailure$;
        this.isExtractReportFailure$ = this.adminAssistFacade.isExtractReportFailure$;
        this.isLoadDistributorErpRegistrationFailure$ = this.erpRegistrationFacade.isLoadDistributorErpRegistrationFailure$;
        this.isCreateIntegrationFailure$ = this.distributorOnboardingFacade.isCreateIntegrationFailure$;
        this.isCreateIntegrationSuccess$ = this.distributorOnboardingFacade.isCreateIntegrationSuccess$;
        this.openCreateIntegrationModal$ = this.distributorOnboardingFacade.openCreateIntegrationModal$;
        this.sourcingReportsUrl = env.environment.sourcingReportsUrl;
        this.tradeServiceUrl = env.environment.tradeServiceUrl;
    }

    //Spinner
    showSpinner() {
      this.spinnerFacade.showSpinner();
    }

    hideSpinner() {
      this.spinnerFacade.hideSpinner();
    }

    //Toast Message
    showToastMessage(toastMessageConfig: ToastMessageConfig) {
      this.toastMessageFacade.showToastMessage(toastMessageConfig);
    }

    resetSearchResultsCache() {
      this.adminAssistFacade.resetSearchResultsCache();
    }

    resetSearchRequestCache() {
      this.adminAssistFacade.resetSearchRequestCache();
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

    extractReport(request: ExtractReport) {
      this.adminAssistFacade.extractReport(request);
    }

    filterIntegratedDistributors(filters: IntegratedDistributorsFilters | null) {
      this.adminAssistFacade.filterIntegratedDistributors(filters);
    }

    getDistributorErpRegistration(distributorId: string) {
      this.erpRegistrationFacade.getDistributorErpRegistration(distributorId);
    }

    openCreateIntegrationModal(company: CompanySummary) {
      this.distributorOnboardingFacade.openCreateIntegrationModal(company);
    }

    createIntegration(request: CreateIntegration) {
      this.distributorOnboardingFacade.createIntegration(request);
    }
}
