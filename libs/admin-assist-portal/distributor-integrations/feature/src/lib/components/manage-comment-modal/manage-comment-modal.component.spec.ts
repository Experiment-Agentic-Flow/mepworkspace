import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ManageCommentModalComponent } from './manage-comment-modal.component';
import { StateService } from '../../application-services/state.service';
import { EMPTY, Subject } from 'rxjs';
import { TranslocoService } from "@jsverse/transloco";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DistributorOnboardingFacade } from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from '@angular/core';
import { OperationEnum } from '../../assets/enums/operation.enum';

describe('ManageCommentModalComponent', () => {
  let component: ManageCommentModalComponent;
  let fixture: ComponentFixture<ManageCommentModalComponent>;

  const stateServiceStub = {
    showToastMessage: jest.fn()
  } as Partial<StateService>;

  const translocoServiceStub = {
    translate: jest.fn()
  } as Partial<TranslocoService>;

  const facadeStub = {
    createComment: jest.fn(),
    updateComment: jest.fn(),
    isAddCommentSuccess$: EMPTY,
    isAddCommentFailure$: EMPTY,
    isModifyCommentSuccess$: EMPTY,
    isModifyCommentFailure$: EMPTY
  } as Partial<DistributorOnboardingFacade>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [ManageCommentModalComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: DistributorOnboardingFacade, useValue: facadeStub }
      ],
      schemas:[CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ManageCommentModalComponent);
    component = fixture.componentInstance;

    component.openModalEvent = new EventEmitter<any>();

    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks(); 
  });

  it('component should be created', () => {
    expect(component).toBeTruthy();
  });

  describe('FormGroup', () => {
    it('should create the formGroup correctly', () => {
      expect(component.formGroup).toBeDefined();
      expect(component.commentControl).toBeDefined();
    });

    it('the comment control should be undefined when formGroup is not initialized', () => {
      component.formGroup = undefined as any;

      expect(component.commentControl).toBeUndefined();
    });

    ['', '   ', null, undefined].forEach((value) => {
      it(`should mark comment as required if value is ${value}`, () => {
          const commentControl = component.formGroup.get('comment');
          commentControl?.setValue(value);
      
          expect(commentControl?.valid).toBeFalsy();
          expect(commentControl?.hasError('required')).toBeTruthy();
      });
    });

    it('should validate comment length to be less than or equal to 500 characters', () => {
      const commentControl = component.formGroup.get('comment');
      const longComment = 'a'.repeat(501);

      commentControl?.setValue(longComment);

      expect(commentControl?.valid).toBeFalsy();
      expect(commentControl?.hasError('maxlength')).toBeTruthy();
    });

    [ '', '  ', null, undefined, 'a'.repeat(501)].forEach((value) => {
      it(`the formGroup should be invalid when comment is ${value}`, () => {
        const commentControl = component.formGroup.get('comment');
        commentControl?.setValue(value);

        expect(commentControl?.valid).toBeFalsy();
        expect(component.formGroup.valid).toBeFalsy();
      });
    });

    it('the formGroup should be valid when comment is a non-empty string with less than or equal to 500 characters', () => {
      const commentControl = component.formGroup.get('comment');
      const validComment = 'This is a valid comment.';

      commentControl?.setValue(validComment);

      expect(commentControl?.valid).toBeTruthy();
      expect(component.formGroup.valid).toBeTruthy();
    });
  });

  describe('isInvalid', () => {
    beforeEach(() => {
      component.formGroup = new FormGroup({
        comment: new FormControl('', [
          Validators.required,
          Validators.maxLength(5),
        ]),
      });
    });

    it('should return true when required error exists and form is submitted', () => {
      const fixture = TestBed.createComponent(ManageCommentModalComponent);
      const component = fixture.componentInstance;

      component.isFormSubmitted = true;

      component.commentControl?.setValue('');
      component.commentControl?.updateValueAndValidity();

      fixture.detectChanges();

      expect(component.isInvalid).toBe(true);
    });

    it('should return false when required error exists and form is not submitted', () => {
      component.isFormSubmitted = false;

      component.commentControl?.setValue('');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(false);
    });

    it('should return true when maxlength error exists', () => {
      component.commentControl?.setValue('123456');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(true);
    });

    it('should return false when control is valid', () => {
      component.commentControl?.setValue('123');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(false);
    });
  });

  describe('openModalEvent', () => {
    let dialog: HTMLDialogElement;

    beforeEach(() => {
      dialog = document.createElement('dialog');
      dialog.id = 'manageCommentModal';
      dialog.showModal = jest.fn();
      document.body.appendChild(dialog);
    });

    afterEach(() => {
      dialog.remove();
    });

    it('should open the modal when openModalEvent is emitted', async () => {
      const resetModalSpy = jest.spyOn(component as any, 'resetModal');

      component.openModalEvent.emit({ operation: 'test' });

      expect(resetModalSpy).toHaveBeenCalled();
      expect(dialog.showModal).toHaveBeenCalled();
    });

    it('should set the title and submitBtnText properly when operation type is Add', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translations: Record<string, string> = {
        'distributorIntegrations.manageCommentModal.add': 'Create Comment',
        'distributorIntegrations.manageCommentModal.addOperation': 'Add'
      };

      jest.spyOn(translocoService, 'translate').mockImplementation(
        (key: string) => translations[key] ?? key
      );

      component.openModalEvent.emit({ operation: OperationEnum.Add, integrationId: '123' });

      expect(component.title).toBe('Create Comment');
      expect(component.submitBtnText).toBe('Add');
    });

    it('should set the title and submitBtnText properly when operation type is Edit', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translations: Record<string, string> = {
        'distributorIntegrations.manageCommentModal.edit': 'Edit Comment',
        'distributorIntegrations.manageCommentModal.saveOperation': 'Save'
      };

      jest.spyOn(translocoService, 'translate').mockImplementation(
        (key: string) => translations[key] ?? key
      );

      component.openModalEvent.emit({ operation: OperationEnum.Edit });

      expect(component.title).toBe('Edit Comment');
      expect(component.submitBtnText).toBe('Save');
    });

    it('should set the integrationId with the value provided in the event when operation type is Add', () => {
      const integrationId = 'test-integration-id';
      component.openModalEvent.emit({ operation: OperationEnum.Add, integrationId });

      expect(component.integrationId).toBe(integrationId);
    });

    it('should set the integrationId to empty when was not provided in the event', () => {
      component.openModalEvent.emit({ operation: OperationEnum.Add });

      expect(component.integrationId).toBe('');
    });

    it('should set the commentId with the value provided in the event when operation type is Edit', () => {
      const comment = { commentId: 'test-comment-id', comment: 'Test comment' } as any;
      component.openModalEvent.emit({ operation: OperationEnum.Edit, comment: comment });

      expect(component.commentId).toBe(comment.commentId);
    });

    it('should set the commentId to empty when comment was not provided in the event', () => {
      component.openModalEvent.emit({ operation: OperationEnum.Edit });

      expect(component.commentId).toBe('');
    });
  });

  it('should close the modal when cancelBtnClick is called', () => {
    let dialog = document.createElement('dialog');
    dialog.id = 'manageCommentModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    component.cancelBtnClick();

    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });

  it('should reset the modal elements when resetModal is called', () => {
    component.title = 'Test Title';
    component.submitBtnText = 'Test Submit';
    component.integrationId = 'Test Integration ID';
    component.commentId = 'Test Comment ID';
    component.formGroup.get('comment')?.setValue('Test Comment');
    component.isFormSubmitted = true;
    component.operation = OperationEnum.Edit;

    (component as any).resetModal();

    expect(component.title).toBe('');
    expect(component.submitBtnText).toBe('');
    expect(component.integrationId).toBe('');
    expect(component.commentId).toBe('');
    expect(component.formGroup.get('comment')?.value).toBe(null);
    expect(component.isFormSubmitted).toBeFalsy();
    expect(component.operation).toBe(OperationEnum.Add);
  });

  describe('onSubmit', () => {
    it('should call addComment method when operation is Add', () => {
      const addCommentSpy = jest.spyOn(component as any, 'addComment');
      component.operation = OperationEnum.Add;

      component.submitBtnClick();

      expect(addCommentSpy).toHaveBeenCalled();
      expect(component.isFormSubmitted).toBeTruthy();
    });

    it('should call editComment method when operation is Edit', () => {
      const editCommentSpy = jest.spyOn(component as any, 'editComment');
      component.operation = OperationEnum.Edit;

      component.submitBtnClick();

      expect(editCommentSpy).toHaveBeenCalled();
      expect(component.isFormSubmitted).toBeTruthy();
    });

    it('should not call addComment or editComment methods when operation is neither Add nor Edit', () => {
      const addCommentSpy = jest.spyOn(component as any, 'addComment');
      const editCommentSpy = jest.spyOn(component as any, 'editComment');
      component.operation = 'InvalidOperation' as OperationEnum;

      component.submitBtnClick();

      expect(addCommentSpy).not.toHaveBeenCalled();
      expect(editCommentSpy).not.toHaveBeenCalled();
      expect(component.isFormSubmitted).toBeTruthy();
    });
  });

  describe('addComment', () => {
    it('should not call createComment if form is invalid', () => {
      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      const createCommentSpy = jest.spyOn(facadeStub, 'createComment');

      component.formGroup.get('comment')?.setValue('');
      component.isFormSubmitted = true;

      component['addComment']();

      expect(createCommentSpy).not.toHaveBeenCalled();
    });

    it('should call createComment with correct parameters if form is valid', () => {
      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      const createCommentSpy = jest.spyOn(facadeStub, 'createComment');

      const integrationId = 'test-integration-id';
      const commentText = 'This is a test comment.';
      component.integrationId = integrationId;
      component.formGroup.get('comment')?.setValue(commentText);
      component.isFormSubmitted = true;

      component['addComment']();

      expect(createCommentSpy).toHaveBeenCalledWith({
        integrationId: integrationId,
        comment: commentText
      });
    });

    it('should show a green toast message when comment was added successfully', fakeAsync(() => {
      const subject = new Subject<void>();
      const stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      const resetModalSpy = jest.spyOn(component as any, 'resetModal');
      const operationCompletedSpy = jest.spyOn(component.operationCompleted, 'emit');

      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      facadeStub.isAddCommentSuccess$ = subject.asObservable();
      component.integrationId = 'test-integration-id';
      component.formGroup.get('comment')?.setValue('This is a test comment.');

      component['addComment']();
      subject.next();

      tick(100);

      expect(component.isBusy).toBeFalsy();
      expect(operationCompletedSpy).toHaveBeenCalled();
      expect(resetModalSpy).toHaveBeenCalled();
      expect(showToastMessageSpy).toHaveBeenCalledWith({
        message: 'Comment added successfully.',
        position: 'bottom-center',
        type: 'success',
        delay: 3000
      });
    }));

    it('should show a red toast message when comment was not added successfully', fakeAsync(() => {
      const subject = new Subject<void>();
      const stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      facadeStub.isAddCommentFailure$ = subject.asObservable();
      component.integrationId = 'test-integration-id';
      component.formGroup.get('comment')?.setValue('This is a test comment.');

      component['addComment']();
      subject.next();

      tick(100);

      expect(component.isBusy).toBeFalsy();
      expect(showToastMessageSpy).toHaveBeenCalledWith({
        message: 'Failed to add comment.',
        position: 'bottom-center',
        type: 'error',
        delay: 3000
      });
    }));
  });

  describe('editComment', () => {
    it('should not call updateComment if form is invalid', () => {
      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      const updateCommentSpy = jest.spyOn(facadeStub, 'updateComment');

      component.formGroup.get('comment')?.setValue('');
      component.isFormSubmitted = true;

      component['editComment']();

      expect(updateCommentSpy).not.toHaveBeenCalled();
    });

    it('should call updateComment with correct parameters if form is valid', () => {
      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      const updateCommentSpy = jest.spyOn(facadeStub, 'updateComment');

      const commentId = 'test-comment-id';
      const commentText = 'This is a test comment.';
      component.commentId = commentId;
      component.formGroup.get('comment')?.setValue(commentText);
      component.isFormSubmitted = true;

      component['editComment']();

      expect(updateCommentSpy).toHaveBeenCalledWith(
        commentId, [{ op: "add", path: "/CommentText",value: commentText } as any]
      );
    });

    it('should show a green toast message when comment was updated successfully', fakeAsync(() => {
      const subject = new Subject<void>();
      const stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      const resetModalSpy = jest.spyOn(component as any, 'resetModal');
      const operationCompletedSpy = jest.spyOn(component.operationCompleted, 'emit');

      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      facadeStub.isModifyCommentSuccess$ = subject.asObservable();
      component.formGroup.get('comment')?.setValue('This is a test comment.');

      component['editComment']();
      subject.next();

      tick(100);

      expect(component.isBusy).toBeFalsy();
      expect(operationCompletedSpy).toHaveBeenCalled();
      expect(resetModalSpy).toHaveBeenCalled();
      expect(showToastMessageSpy).toHaveBeenCalledWith({
        message: 'Comment updated successfully.',
        position: 'bottom-center',
        type: 'success',
        delay: 3000
      });
    }));

    it('should show a red toast message when comment was not updated successfully', fakeAsync(() => {
      const subject = new Subject<void>();
      const stateService = TestBed.inject(StateService);
      const showToastMessageSpy = jest.spyOn(stateService, 'showToastMessage');

      const facadeStub = TestBed.inject(DistributorOnboardingFacade);
      facadeStub.isModifyCommentFailure$ = subject.asObservable();
      component.integrationId = 'test-integration-id';
      component.formGroup.get('comment')?.setValue('This is a test comment.');

      component['editComment']();
      subject.next();

      tick(100);

      expect(component.isBusy).toBeFalsy();
      expect(showToastMessageSpy).toHaveBeenCalledWith({
        message: 'Failed to update comment.',
        position: 'bottom-center',
        type: 'error',
        delay: 3000
      });
    }));
  });
});