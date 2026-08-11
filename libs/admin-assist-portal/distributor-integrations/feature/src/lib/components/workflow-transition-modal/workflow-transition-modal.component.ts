import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import {
  CreateComment,
  CreateTransition,
  DistributorOnboardingFacade,
  IntegrationDetails,
  IntegrationStatusEnum,
  PatchOperation,
  TransitionStatusEnum,
  workflowByIntegrationType,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { IntegrationTypeEnum, ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { take } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { OperationEnum } from '../../assets/enums/operation.enum';
import { WorkflowPipe } from '../../assets/pipes/workflow.pipe';

@Component({
  standalone: false,
  selector: 'mep-workflow-transition',
  templateUrl: './workflow-transition-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./workflow-transition-modal.component.scss'],
})
export class WorkflowTransitionModalComponent implements OnInit {
  readonly translationBaseSelector = 'distributorIntegrations.workflowTransitionModal';

  @Input() openModalEvent: EventEmitter<{ operation: OperationEnum; integration: IntegrationDetails }> =
    new EventEmitter();
  @Output() operationCompleted = new EventEmitter<boolean>();

  formGroup: FormGroup;
  title: string = '';
  subtitle: string = '';
  submitBtnText: string = '';
  isBusy: boolean = false;
  isFormSubmitted: boolean = false;
  integration: IntegrationDetails;
  operation: OperationEnum;
  btnColor: string = 'primary';

  get commentControl() {
    return this.formGroup?.get('comment');
  }

  get isInvalid(): boolean {
    return (
      (this.commentControl?.hasError('required') && this.isFormSubmitted) || this.commentControl?.hasError('maxlength')
    );
  }

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private distributorOnboardingFacade: DistributorOnboardingFacade
  ) {}

  ngOnInit(): void {
    this.setupForm();

    this.openModalEvent.subscribe((event: any) => {
      this.resetModal();
      this.operation = event?.operation;
      this.integration = event?.integration;

      switch (this.operation) {
        case OperationEnum.PlaceOnHold:
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.placeOnHold`);
          this.subtitle = this.translocoService.translate(`${this.translationBaseSelector}.placeOnHoldMessage`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.placeOnHold`);
          this.btnColor = 'warning';
          break;

        case OperationEnum.Resume:
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.resumeIntegration`);
          this.subtitle = this.translocoService.translate(`${this.translationBaseSelector}.resumeIntegrationMessage`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.resumeProgress`);
          this.btnColor = 'secondary';
          break;

        case OperationEnum.Advance:
          const currentStep = new WorkflowPipe().transform(
            this.integration.currentTransitionStatus as TransitionStatusEnum
          );

          this.title = this.translocoService.translate(`${this.translationBaseSelector}.advanceIntegration`);
          this.subtitle = this.translocoService.translate(`${this.translationBaseSelector}.advanceIntegrationMessage`, {
            step: currentStep,
          });
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.advanceIntegration`);
          this.btnColor = 'primary';
          break;
      }

      document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.showModal();
    });
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.close();
  }

  submitBtnClick() {
    this.isFormSubmitted = true;
    this.formControlsValidity();

    if (this.formGroup.valid) {
      this.isBusy = true;

      const request = {
        comment: this.commentControl?.value.trim(),
        integrationId: this.integration.integrationId,
        integrationStatus: this.getStatus(),
      } as CreateComment;

      this.distributorOnboardingFacade.createComment(request);

      this.distributorOnboardingFacade.isAddCommentSuccess$.pipe(take(1)).subscribe((_) => {
        if (this.operation === OperationEnum.Advance) {
          this.markStepCompleted();
        } else {
          this.updateCurrentStep();
        }
      });

      this.distributorOnboardingFacade.isAddCommentFailure$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;

        this.stateService.showToastMessage(new ToastMessageConfig('Failed to add comment.', 'error'));
      });
    }
  }

  private getStatus() {
    let status = IntegrationStatusEnum.Completed;

    switch (this.operation) {
      case OperationEnum.PlaceOnHold:
        status = IntegrationStatusEnum.OnHold;
        break;

      case OperationEnum.Resume:
        status = IntegrationStatusEnum.Resumed;
        break;
    }

    return status;
  }

  private markStepCompleted() {
    const currentWorkflow = workflowByIntegrationType[this.integration.type];
    const index = currentWorkflow.findIndex((step) => step.status === this.integration.currentTransitionStatus);
    const nextStep = currentWorkflow[index + 1].status;

    const request = {
      integrationId: this.integration.integrationId,
      transitionStatus: nextStep,
      startTransition: false,
    } as CreateTransition;

    this.distributorOnboardingFacade.createTransition(request);

    this.distributorOnboardingFacade.isAddTransitionSuccess$.pipe(take(1)).subscribe((_) => {
      this.isBusy = false;
      document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.close();

      this.stateService.showToastMessage(new ToastMessageConfig('Step marked as completed successfully.', 'success'));
      this.operationCompleted.emit();
    });

    this.distributorOnboardingFacade.isAddTransitionFailure$.pipe(take(1)).subscribe((_) => {
      this.stateService.showToastMessage(new ToastMessageConfig('Failed to start the step.', 'error'));
    });
  }

  private updateCurrentStep() {
    const placeOnHold = this.operation === OperationEnum.PlaceOnHold;
    const lastTransition = this.integration.transitions[this.integration.transitions.length - 1];

    const request = {
      op: 'add',
      path: '/IsPaused',
      value: placeOnHold,
    } as PatchOperation;

    this.distributorOnboardingFacade.updateTransition(lastTransition.transitionId, [request]);

    this.distributorOnboardingFacade.isModifyTransitionSuccess$.pipe(take(1)).subscribe((_) => {
      if (
        this.integration.currentTransitionStatus === TransitionStatusEnum.TestingAndValidation &&
        this.integration.type === IntegrationTypeEnum.Pricing
      ) {
        const currentSubStep = lastTransition.transitionSteps.find((step) => !step.finishedDateTimeUtc);

        if (currentSubStep) {
          this.distributorOnboardingFacade.updateTransitionStep(currentSubStep.transitionStepId, [request]);

          this.distributorOnboardingFacade.isModifyTransitionStepSuccess$.pipe(take(1)).subscribe((_) => {
            this.handleSuccess(placeOnHold);
          });

          this.distributorOnboardingFacade.isModifyTransitionStepFailure$.pipe(take(1)).subscribe((_) => {
            this.handleFailure(placeOnHold);
          });
        } else {
          this.handleSuccess(placeOnHold);
        }
      } else {
        this.handleSuccess(placeOnHold);
      }
    });

    this.distributorOnboardingFacade.isModifyTransitionFailure$.pipe(take(1)).subscribe((_) => {
      this.handleFailure(placeOnHold);
    });
  }

  private handleSuccess(placeOnHold: boolean) {
    this.isBusy = false;
    document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.close();

    const message = placeOnHold ? 'Integration placed on hold successfully.' : 'Integration resumed successfully.';
    this.stateService.showToastMessage(new ToastMessageConfig(message, 'success'));
    this.operationCompleted.emit();
  }

  private handleFailure(placeOnHold: boolean) {
    this.isBusy = false;

    const errorMessage = placeOnHold ? 'Failed to place integration on hold.' : 'Failed to resume integration.';
    this.stateService.showToastMessage(new ToastMessageConfig(errorMessage, 'error'));
  }

  private setupForm() {
    this.formGroup = this.formBuilder.group({
      comment: [null, [this.requiredValidator.bind(this), Validators.maxLength(500)]],
    });
  }

  private formControlsValidity() {
    this.commentControl?.updateValueAndValidity();
  }

  private resetModal() {
    this.operation = null;
    this.integration = null;
    this.title = '';
    this.submitBtnText = '';
    this.formGroup.reset();
    this.isFormSubmitted = false;
  }

  private requiredValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { required: true };
    }

    return null;
  }
}
