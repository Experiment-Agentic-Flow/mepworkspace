import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { ActivatedRoute } from '@angular/router';
import { StateService } from '../application-services/state.service';
import { combineLatest, filter, skip, Subject, switchMap, takeUntil, tap } from 'rxjs';
import {
  CommunicationMethodEnum,
  CompanyDetail,
  DistributorErpRegistration,
  DistributorProfile,
  ToastMessageConfig,
  UserRoleTypeEnum,
} from '@hcworkspace/admin-assist-portal/app';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';

@Component({
  selector: 'mep-branch-config',
  templateUrl: './branch-config.component.html',
  styleUrl: './branch-config.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BranchConfigComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();

  breadcrumbItems = [];
  isCheckboxDisabled = true;
  devMode: boolean = false;
  isLoading: boolean = false;
  companyDetail: CompanyDetail = null;
  distributorErpRegistration: DistributorErpRegistration = null;
  readonly translationBaseSelector = 'branchConfig';

  constructor(
    private router: Router,
    private stateService: StateService,
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService
  ) {}

  get isCommunicationMethodPolling(): boolean {
    return (
      this.distributorErpRegistration?.procurementConfiguration.communicationMethod === CommunicationMethodEnum.Polling
    );
  }

  ngOnInit() {
    this.isLoading = true;

    combineLatest([this.activatedRoute.queryParams, this.stateService.userProfile$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([params, userProfile]) => {
        this.devMode = params['devMode'] === 'true';
        this.setupBreadcrumbs();

        const isInternalDeveloper = userProfile?.userRoleTypes?.includes(UserRoleTypeEnum.InternalCompanyDeveloper);

        if (this.devMode && !isInternalDeveloper) {
          localStorage.setItem('isNotInternalDeveloper', JSON.stringify(true));
          this.router.navigate(['/', AdminAssistPortalRoutes.BranchSearch]);
        }
      });

    this.activatedRoute.params
      .pipe(
        takeUntil(this.unsubscribe$),
        tap(() => this.stateService.showSpinner()),
        switchMap((params) => {
          this.stateService.getCompanyDetail(params['id']);

          return this.stateService.companyDetail$.pipe(filter((data) => !!data));
        }),
        switchMap((companyDetail) => {
          this.calculatePricingSource(companyDetail);
          this.stateService.getDistributorErpRegistration(companyDetail.companyId);

          return this.stateService.distributorErpRegistration$.pipe(
            skip(1),
            filter((data) => !!data)
          );
        })
      )
      .subscribe((distributorErpRegistration) => {
        this.distributorErpRegistration = distributorErpRegistration;
        this.isLoading = false;
        this.stateService.hideSpinner();
      });

    this.stateService.isLoadCompanyDetailFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handleFailureState('Failed to return company data');
    });

    this.stateService.isLoadDistributorErpRegistrationFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handleFailureState('Failed to return ERP Registration data');
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private calculatePricingSource(companyDetail: CompanyDetail) {
    this.companyDetail = companyDetail;

    let pricingSource: string | undefined;
    let effectiveDirectConnectFields: DistributorProfile | undefined;

    const directConnectEnabled = companyDetail.distributorProfile?.directConnectEnabled;
    const directConnectUseParentProfile = companyDetail.distributorProfile?.directConnectUseParentProfile;

    switch (true) {
      case directConnectEnabled === false:
      case directConnectEnabled === true && directConnectUseParentProfile === false:
        effectiveDirectConnectFields = companyDetail.distributorProfile;
        break;

      case directConnectEnabled === true && directConnectUseParentProfile === true:
        const distributorProfile = this.findDistributorProfile(companyDetail);

        effectiveDirectConnectFields = distributorProfile?.directConnectEnabled ? distributorProfile : undefined;
        break;
    }

    switch (true) {
      case directConnectEnabled === false:
        pricingSource = 'Price File';
        break;

      case directConnectEnabled === true && effectiveDirectConnectFields === undefined:
        pricingSource = undefined;
        break;

      case directConnectEnabled === true && effectiveDirectConnectFields?.directConnectUseBoomi === false:
        pricingSource = 'Direct Connect Legacy';
        break;

      case directConnectEnabled === true && effectiveDirectConnectFields?.directConnectUseBoomi === true:
        pricingSource = 'Direct Connect Boomi';
        break;
    }

    this.companyDetail = { ...this.companyDetail, pricingSource, effectiveDirectConnectFields };
  }

  private setupBreadcrumbs() {
    const translationKey = this.devMode ? 'developerBranchConfig' : 'distributorBranchConfig';

    this.breadcrumbItems = [
      {
        label: this.translocoService.translate(`${this.translationBaseSelector}.branchSearch`),
        url: AdminAssistPortalRoutes.BranchSearch,
      },
      {
        label: this.translocoService.translate(`${this.translationBaseSelector}.${translationKey}`),
        url: undefined,
      },
    ];
  }

  private handleFailureState(toastMessage: string) {
    const companyBaseDetail = JSON.parse(localStorage.getItem(AdminAssistPortalConstants.COMPANY_BASE_DETAIL_KEY));
    this.companyDetail = companyBaseDetail;

    this.isLoading = false;
    this.stateService.hideSpinner();
    this.stateService.showToastMessage(new ToastMessageConfig(toastMessage, 'error'));
  }

  private findDistributorProfile(companyDetail: CompanyDetail) {
    const companyMap = new Map(
      companyDetail.associatedCompanies.map((company: CompanyDetail) => [company.tsoCompanyId, company])
    );

    let currentParentId = companyDetail.tsoParentCompanyId;

    while (currentParentId) {
      const parentCompany = companyMap.get(currentParentId) as CompanyDetail;

      if (!parentCompany) {
        return undefined;
      }

      const profile = parentCompany.distributorProfile;

      if (profile?.directConnectEnabled === true && profile?.directConnectUseParentProfile === false) {
        return profile;
      }

      currentParentId = parentCompany.tsoParentCompanyId;
    }

    return undefined;
  }
}
