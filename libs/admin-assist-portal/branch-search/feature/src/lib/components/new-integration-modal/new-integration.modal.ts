import { Component, OnInit, OnDestroy } from "@angular/core";
import { CompanySummary, CreateIntegration, IntegrationTypeEnum, ToastMessageConfig } from "@hcworkspace/admin-assist-portal/app";
import { StateService } from "../../application-services/state.service";
import { Router } from "@angular/router";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-new-integration-modal',
  templateUrl: './new-integration.modal.html',
  styleUrl: './new-integration.modal.scss',
  standalone: false
})
export class NewIntegrationModal implements OnInit, OnDestroy {
  isBusy: boolean = false;
  showErrorMsg: boolean = false;
  company: CompanySummary | null = null;
  selectedType: IntegrationTypeEnum | null = null;

  private destroy$ = new Subject<void>();

  constructor(private stateService: StateService, private router: Router) {}

  ngOnInit(): void {
    this.stateService.openCreateIntegrationModal$.pipe(takeUntil(this.destroy$)).subscribe((action) => {
      this.resetState();

      this.company = action.company;
      document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.showModal();
    });
  }

  radioBtnChanged(event: any) {
    this.showErrorMsg = false;
    this.selectedType = event.target.innerText as IntegrationTypeEnum;
  }

  startBtnClick() {
    if(this.selectedType) {
      this.isBusy = true; 

      const request = {
        distributorId: this.company.companyId,
        type: this.selectedType
      } as CreateIntegration;
      this.stateService.createIntegration(request);

      this.stateService.isCreateIntegrationSuccess$.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.isBusy = false;
        this.router.navigate(['/', AdminAssistPortalRoutes.DistributorIntegrations]);
      });

      this.stateService.isCreateIntegrationFailure$.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.isBusy = false;
        this.stateService.showToastMessage(new ToastMessageConfig('Error: Distributor Integration Start failed.', 'error'));
      });
    } else {
      this.showErrorMsg = true;
    }
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.close();
  }

  resetState() {
    this.showErrorMsg = false;
    this.selectedType = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}