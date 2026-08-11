import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import {
  CompanySummary,
  CreateIntegration,
  IntegrationTypeEnum,
  ToastMessageConfig,
} from '@hcworkspace/admin-assist-portal/app';
import { StateService } from '../../application-services/state.service';
import { Router } from '@angular/router';
import { AdminAssistPortalRoutes } from '@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes';
import { Subject, takeUntil } from 'rxjs';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'mep-new-integration-modal',
  templateUrl: './new-integration.modal.html',
  styleUrl: './new-integration.modal.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NewIntegrationModal implements OnInit, OnDestroy {
  formGroup: FormGroup;
  isBusy: boolean = false;
  isFormSubmitted: boolean = false;
  company: CompanySummary | null = null;
  selectedType: IntegrationTypeEnum | null = null;
  integrationTypeEnum = IntegrationTypeEnum;

  private destroy$ = new Subject<void>();

  get typeControl() {
    return this.formGroup?.get('type');
  }

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setupForm();

    this.stateService.openCreateIntegrationModal$.pipe(takeUntil(this.destroy$)).subscribe((action) => {
      this.resetModal();

      this.company = action.company;
      document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.showModal();
    });
  }

  setupForm() {
    this.formGroup = this.formBuilder.group({
      type: [null, [Validators.required]],
    });
  }

  radioBtnChanged(event: any) {
    this.selectedType = event.target.innerText as IntegrationTypeEnum;
    this.typeControl?.setValue(this.selectedType);
  }

  startBtnClick() {
    this.isFormSubmitted = true;
    this.formControlsValidity();

    if (this.formGroup.valid) {
      this.isBusy = true;

      const request = {
        distributorId: this.company?.companyId,
        type: this.selectedType,
      } as CreateIntegration;
      this.stateService.createIntegration(request);

      this.stateService.isCreateIntegrationSuccess$.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.isBusy = false;
        this.router.navigate(['/', AdminAssistPortalRoutes.DistributorIntegrations]);
      });

      this.stateService.isCreateIntegrationFailure$.pipe(takeUntil(this.destroy$)).subscribe(() => {
        this.isBusy = false;
        this.stateService.showToastMessage(
          new ToastMessageConfig('Error: Distributor Integration Start failed.', 'error')
        );
      });
    }
  }

  formControlsValidity() {
    this.typeControl?.updateValueAndValidity();
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#newIntegrationModal')?.close();
  }

  resetModal() {
    this.selectedType = null;
    this.company = null;
    this.isFormSubmitted = false;
    this.formGroup.reset();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
