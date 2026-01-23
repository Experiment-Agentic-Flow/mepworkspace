import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { ActivatedRoute } from '@angular/router';
import { StateService } from '../application-services/state.service';
import { filter, skip, Subject, switchMap, takeUntil, tap } from 'rxjs';
import { CompanyDetail } from '@hcworkspace/admin-assist-portal/app';
import { StatusEnum } from 'libs/admin-assist-portal/branch-search/feature/src/lib/enums/status.enum';
import { AddressFormatPipe } from 'libs/admin-assist-portal/branch-search/feature/src/lib/pipes/address-format.pipe';

@Component({
  selector: 'mep-branch-config',
  templateUrl: './branch-config.component.html',
  styleUrl: './branch-config.component.scss',
  standalone: false,
})
export class BranchConfigComponent implements OnInit {
  private unsubscribe$ = new Subject<void>();

  breadcrumbItems = [];
  companyDetail: CompanyDetail = null;
  readonly translationBaseSelector = 'branchConfig';

  constructor(
    private stateService: StateService,
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.setupBreadcrumbs();

    this.activatedRoute.params.pipe(takeUntil(this.unsubscribe$),
      tap(() => this.stateService[1].showSpinner()),
      switchMap((params) => {
        const companyId = params['id'];
        this.stateService[0].getCompanyDetail(companyId)
        
        return this.stateService[0].companyDetail$.pipe(skip(1), filter(data => !!data));
      })
    ).subscribe((companyDetail) => {
      this.companyDetail = companyDetail;
      this.stateService[1].hideSpinner();
    });
  }

  setBadgeColor(status: string) {
    switch (status) {
      case StatusEnum.Active:
        return 'success';

      case StatusEnum.Inactive:
        return 'high-contrast';

      case StatusEnum.Pending:
        return 'secondary';

      default:
        return 'primary';
    }
  }

   displayAddress(data: CompanyDetail): string {
    const addressPipe = new AddressFormatPipe();

    switch(true) {
      case !!data.billingAddress:
        return addressPipe.transform(data.billingAddress);
      case !!data.shippingAddress:
        return addressPipe.transform(data.shippingAddress);
      default:
        return 'No billing or shipping address found';
    }
  }

  private setupBreadcrumbs() {
    this.breadcrumbItems = [
      {
        label: 'Branch Search',
        //label: this.translocoService.translate(`${this.translationBaseSelector}.branchSearch`),
        url: AdminAssistPortalRoutes.BranchSearch,
      },
      {
        label: 'Distributor Branch Configuration',
        //label: this.translocoService.translate(`${this.translationBaseSelector}.distributorBranchConfig`),
        url: undefined,
      }
    ];
  }
}