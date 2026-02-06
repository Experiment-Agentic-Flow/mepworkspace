import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { ActivatedRoute } from '@angular/router';
import { StateService } from '../application-services/state.service';
import { filter, skip, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { CompanyDetail, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';
import { DistributorProfile } from 'apps/admin-assist-portal/src/app/models/responses/distributor-profile.model';

@Component({
  selector: 'mep-branch-config',
  templateUrl: './branch-config.component.html',
  styleUrl: './branch-config.component.scss',
  standalone: false,
})
export class BranchConfigComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject<void>();

  breadcrumbItems = [];
  companyDetail: CompanyDetail = null;
  isCheckboxDisabled = true;
  isLoading: boolean = false;
  readonly translationBaseSelector = 'branchConfig';

  constructor(
    private stateService: StateService,
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.isLoading = true;
    this.setupBreadcrumbs();

    this.activatedRoute.params.pipe(takeUntil(this.unsubscribe$),
      tap(() => this.stateService.showSpinner()),
      switchMap((params) => {
        const companyId = params['id'];
        this.stateService.getCompanyDetail(companyId)
        
        return this.stateService.companyDetail$.pipe(skip(1), filter(data => !!data));
      })
    ).subscribe((companyDetail) => {
      this.calculatePricingSource(companyDetail);

      this.isLoading = false;
      this.stateService.hideSpinner();
    });

    this.stateService.isLoadCompanyDetailFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      const companyBaseDetail = JSON.parse(localStorage.getItem(AdminAssistPortalConstants.COMPANY_BASE_DETAIL_KEY));
      this.companyDetail = companyBaseDetail;
      
      this.isLoading = false;
      this.stateService.hideSpinner();
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to return company data', 'error'));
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

    switch(true) {
      case directConnectEnabled === false:
        effectiveDirectConnectFields = undefined;
        break;

      case directConnectEnabled === true && directConnectUseParentProfile === false:
        effectiveDirectConnectFields = companyDetail.distributorProfile;
        break;

      case directConnectEnabled === true && directConnectUseParentProfile === true:
        effectiveDirectConnectFields = companyDetail.associatedCompanies.find((assocCompany) => assocCompany.tsoParentCompanyId === companyDetail.tsoParentCompanyId)?.distributorProfile ?? undefined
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
        break;;

      case directConnectEnabled === true && effectiveDirectConnectFields?.directConnectUseBoomi === true:
        pricingSource = 'Direct Connect Boomi';
        break;
    }

    this.companyDetail = { ...this.companyDetail, pricingSource, effectiveDirectConnectFields };
  }
  
  private setupBreadcrumbs() {
    this.breadcrumbItems = [
      {
        label: this.translocoService.translate(`${this.translationBaseSelector}.branchSearch`),
        url: AdminAssistPortalRoutes.BranchSearch,
      },
      {
        label: this.translocoService.translate(`${this.translationBaseSelector}.distributorBranchConfig`),
        url: undefined,
      }
    ];
  }
}