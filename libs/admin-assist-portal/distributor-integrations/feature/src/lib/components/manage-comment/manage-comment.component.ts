import { Component, Input, OnInit, EventEmitter } from "@angular/core";
import { AbstractControl, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { OperationEnum } from "../../assets/enums/operation.enum";
import { TranslocoService } from "@jsverse/transloco";
import { CreateComment, DistributorOnboardingFacade } from "@hcworkspace/admin-assist-portal/distributor-integrations/data-access";
import { StateService } from "../../application-services/state.service";
import { ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';

@Component({
  standalone: false,
  selector: 'mep-manage-comment',
  templateUrl: './manage-comment.component.html',
  styleUrls: ['./manage-comment.component.scss']
})
export class ManageCommentComponent implements OnInit {
  readonly translationBaseSelector = 'distributorIntegrations.commentModal';

  @Input() openModalEvent: EventEmitter<{ operation: OperationEnum; integrationId: string }> = new EventEmitter();
  
  formGroup: FormGroup;
  title: string = '';
  submitBtnText: string = '';
  isBusy: boolean = false;
  integrationId: string = '';
  isFormSubmitted: boolean = false;
  operation: OperationEnum = OperationEnum.Add;

  get commentControl() {
    return this.formGroup.get('comment');
  }

  get isInvalid(): boolean {
    return (
      (this.commentControl.errors?.required && this.isFormSubmitted) ||
      this.commentControl.errors?.maxlength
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
      this.operation = event.operation;
      this.integrationId = event.integrationId;

      switch(this.operation) {
        case OperationEnum.Add:
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.add`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.addOperation`);
          break;
        
        case OperationEnum.Edit:
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.edit`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.saveOperation`);
          break;
      }

      document.querySelector<HTMLDialogElement>('#manageCommentModal')?.showModal();
    });
  }

  cancelBtnClick() {
    this.resetModal();
    document.querySelector<HTMLDialogElement>('#manageCommentModal')?.close();
  }

  submitBtnClick() {
    this.isFormSubmitted = true;
    this.formControlsValidity();

    switch(this.operation) {
      case OperationEnum.Add:
        this.addComment();
        break;
      case OperationEnum.Edit:
        // To be implemented in future when Edit Comment functionality is added
        break;
    }
  }

  private addComment() {
    if(this.formGroup.valid) {
      this.isBusy = true;

      const request = {
        comment: this.commentControl?.value,
        integrationId: this.integrationId
      } as CreateComment;

      this.distributorOnboardingFacade.createComment(request);

      this.distributorOnboardingFacade.isAddCommentSuccess$.subscribe((_) => {
        this.isBusy = false;

        this.resetModal();
        document.querySelector<HTMLDialogElement>('#manageCommentModal')?.close();
        this.stateService.showToastMessage(new ToastMessageConfig('Comment added successfully.', 'success'));
      });

      this.distributorOnboardingFacade.isAddCommentFailure$.subscribe((_) => {
        this.isBusy = false;

        this.stateService.showToastMessage(new ToastMessageConfig('Failed to add comment.', 'error'));
      });
    }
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
    this.operation = OperationEnum.Add;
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