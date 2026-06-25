import { Component, EventEmitter, Input, OnInit } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { StateService } from "../../application-services/state.service";
import { TranslocoService } from "@jsverse/transloco";
import { DistributorOnboardingFacade } from "@hcworkspace/admin-assist-portal/distributor-integrations/data-access";

@Component({
  standalone: false,
  selector: 'mep-workflow-transition',
  templateUrl: './workflow-transition-modal.component.html',
  styleUrls: ['./workflow-transition-modal.component.scss']
})
export class WorkflowTransitionModalComponent implements OnInit {
  readonly translationBaseSelector = 'distributorIntegrations.workflowTransitionModal';
  
  @Input() openModalEvent: EventEmitter<any> = new EventEmitter();
  
  formGroup: FormGroup;
  title: string = '';
  subtitle: string = '';
  submitBtnText: string = '';
  isBusy: boolean = false;
  integrationId: string = '';
  isFormSubmitted: boolean = false;

  get commentControl() {
    return this.formGroup?.get('comment');
  }

  get isInvalid(): boolean {
    return (
      (this.commentControl?.hasError('required') && this.isFormSubmitted) ||
      this.commentControl?.hasError('maxlength')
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
      this.integrationId = event?.integrationId || '';

      document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.showModal();
    });
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#workflowTransitionModal')?.close();
  }

  submitBtnClick() {
    this.isFormSubmitted = true;
    this.formControlsValidity();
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
    this.integrationId = '';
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