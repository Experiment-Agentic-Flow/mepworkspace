import { Component, Input, OnInit, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OperationEnum } from '../../assets/enums/operation.enum';
import { TranslocoService } from '@jsverse/transloco';
import {
  CreateComment,
  DistributorOnboardingFacade,
  PatchOperation,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { StateService } from '../../application-services/state.service';
import { ToastMessageConfig } from '@hcworkspace/admin-assist-portal/app';
import { take } from 'rxjs';

@Component({
  standalone: false,
  selector: 'mep-manage-comment',
  templateUrl: './manage-comment-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./manage-comment-modal.component.scss'],
})
export class ManageCommentModalComponent implements OnInit {
  readonly translationBaseSelector = 'distributorIntegrations.manageCommentModal';

  @Input() openModalEvent: EventEmitter<{ operation: OperationEnum; integrationId?: string; comment?: Comment }> =
    new EventEmitter();
  @Output() operationCompleted = new EventEmitter<void>();

  formGroup: FormGroup;
  title: string = '';
  submitBtnText: string = '';
  isBusy: boolean = false;
  integrationId: string = '';
  commentId: string = '';
  isFormSubmitted: boolean = false;
  operation: OperationEnum = OperationEnum.Add;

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
      this.operation = event.operation;

      switch (this.operation) {
        case OperationEnum.Add:
          this.integrationId = event.integrationId || '';
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.add`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.addOperation`);
          break;

        case OperationEnum.Edit:
          this.commentId = event.comment?.commentId || '';
          this.commentControl?.setValue(event.comment?.commentText);
          this.title = this.translocoService.translate(`${this.translationBaseSelector}.edit`);
          this.submitBtnText = this.translocoService.translate(`${this.translationBaseSelector}.saveOperation`);
          break;
      }

      document.querySelector<HTMLDialogElement>('#manageCommentModal')?.showModal();
    });
  }

  cancelBtnClick() {
    document.querySelector<HTMLDialogElement>('#manageCommentModal')?.close();
  }

  submitBtnClick() {
    this.isFormSubmitted = true;
    this.formControlsValidity();

    switch (this.operation) {
      case OperationEnum.Add:
        this.addComment();
        break;
      case OperationEnum.Edit:
        this.editComment();
        break;
    }
  }

  private addComment() {
    if (this.formGroup.valid) {
      this.isBusy = true;

      const request = {
        comment: this.commentControl?.value.trim(),
        integrationId: this.integrationId,
      } as CreateComment;

      this.distributorOnboardingFacade.createComment(request);

      this.distributorOnboardingFacade.isAddCommentSuccess$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;

        this.resetModal();
        document.querySelector<HTMLDialogElement>('#manageCommentModal')?.close();
        this.stateService.showToastMessage(new ToastMessageConfig('Comment added successfully.', 'success'));

        this.operationCompleted.emit();
      });

      this.distributorOnboardingFacade.isAddCommentFailure$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;

        this.stateService.showToastMessage(new ToastMessageConfig('Failed to add comment.', 'error'));
      });
    }
  }

  private editComment() {
    if (this.formGroup.valid) {
      this.isBusy = true;

      const request = {
        op: 'add',
        path: '/CommentText',
        value: this.commentControl?.value.trim(),
      } as PatchOperation;

      this.distributorOnboardingFacade.updateComment(this.commentId, [request]);

      this.distributorOnboardingFacade.isModifyCommentSuccess$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;

        this.resetModal();
        document.querySelector<HTMLDialogElement>('#manageCommentModal')?.close();
        this.stateService.showToastMessage(new ToastMessageConfig('Comment updated successfully.', 'success'));

        this.operationCompleted.emit();
      });

      this.distributorOnboardingFacade.isModifyCommentFailure$.pipe(take(1)).subscribe((_) => {
        this.isBusy = false;

        this.stateService.showToastMessage(new ToastMessageConfig('Failed to update comment.', 'error'));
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
    this.commentId = '';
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
