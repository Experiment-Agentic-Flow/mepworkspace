import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { AdminAssistPortalConstants } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-constants';
import { CompanySummary, UserProfile, UserRoleTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { StateService } from '../../../application-services/state.service';
import { SharedApiService } from '@hcworkspace/admin-assist-portal/shared/data-access';
import { InfoModal, StatusEnum } from '@hcworkspace/admin-assist-portal/shared/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-actions-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'actionsTemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      <modus-wc-dropdown-menu
        button-color="tertiary"
        button-size="xs"
        button-variant="filled"
        menu-offset="1"
        menu-placement="bottom-start"
        menu-size="md"
      >
        <div slot="button">
          <modus-wc-icon name="more_vertical" size="xs"></modus-wc-icon>
        </div>

        <div slot="menu">
          <modus-wc-menu-item
            id="viewBranchConfig"
            label="View Branch Configuration"
            (click)="navigateToBranchConfig(cell.data)"
          ></modus-wc-menu-item>
          @if (isInternalDeveloper) {
            <modus-wc-menu-item
              id="viewDeveloperBranchConfig"
              label="View Developer Branch Configuration"
              (click)="navigateToBranchConfig(cell.data, true)"
            ></modus-wc-menu-item>
          }
          <modus-wc-menu-item
            id="startNewIntegration"
            label="Start Distributor Integration"
            (click)="startNewIntegration(cell.data)"
          ></modus-wc-menu-item>
        </div>
      </modus-wc-dropdown-menu>
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ActionsCellTemplateComponent implements OnInit {
  isInternalDeveloper: boolean = false;

  constructor(
    private router: Router,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private sharedApiService: SharedApiService
  ) {}

  ngOnInit() {
    this.stateService.userProfile$.subscribe((userProfile: UserProfile) => {
      this.isInternalDeveloper = userProfile?.userRoleTypes?.includes(UserRoleTypeEnum.InternalCompanyDeveloper);
    });
  }

  navigateToBranchConfig(data: CompanySummary, isDeveloper: boolean = false) {
    let companyBaseDetail = {
      companyId: data.companyId,
      companyName: data.companyName,
      companyStatus: data.companyStatus,
      shippingAddress: data.shippingAddress,
      billingAddress: data.billingAddress,
    };
    localStorage.setItem(AdminAssistPortalConstants.COMPANY_BASE_DETAIL_KEY, JSON.stringify(companyBaseDetail));

    if (isDeveloper) {
      this.router.navigate(['/', AdminAssistPortalRoutes.BranchConfig, data.companyId], {
        queryParams: { devMode: true },
      });
    } else {
      this.router.navigate(['/', AdminAssistPortalRoutes.BranchConfig, data.companyId]);
    }
  }

  startNewIntegration(data: CompanySummary) {
    if (data.companyStatus === StatusEnum.Active) {
      this.stateService.openCreateIntegrationModal(data);
    } else {
      let infoModal = new InfoModal();
      infoModal = {
        ...infoModal,
        title: this.translocoService.translate('branchSearch.warningModal.title'),
        subtitle: this.translocoService.translate('branchSearch.warningModal.message'),
        primaryBtnText: this.translocoService.translate('branchSearch.warningModal.closeBtn'),
        secondaryBtnText: undefined,
        useEvents: false,
      } as InfoModal;

      this.sharedApiService.showModal(infoModal);
    }
  }
}
