import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WorkflowTransitionModalComponent } from './workflow-transition-modal.component';
import { StateService } from '../../application-services/state.service';
import { EMPTY, Subject } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { ReactiveFormsModule } from '@angular/forms';
import {
  DistributorOnboardingFacade,
  IntegrationDetails,
  TransitionStatusEnum,
} from '@hcworkspace/admin-assist-portal/distributor-integrations/data-access';
import { IntegrationTypeEnum } from '@hcworkspace/admin-assist-portal/app';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from '@angular/core';
import { OperationEnum } from '../../assets/enums/operation.enum';

describe('WorkflowTransitionModalComponent', () => {
  let component: WorkflowTransitionModalComponent;
  let fixture: ComponentFixture<WorkflowTransitionModalComponent>;

  const stateServiceStub = {
    showToastMessage: jest.fn(),
  } as Partial<StateService>;

  const translocoServiceStub = {
    translate: jest.fn().mockReturnValue(''),
  } as Partial<TranslocoService>;

  const facadeStub = {
    createComment: jest.fn(),
    isAddCommentSuccess$: EMPTY,
    isAddCommentFailure$: EMPTY,
    createTransition: jest.fn(),
    isAddTransitionSuccess$: EMPTY,
    isAddTransitionFailure$: EMPTY,
    updateTransition: jest.fn(),
    isModifyTransitionSuccess$: EMPTY,
    isModifyTransitionFailure$: EMPTY,
    updateTransitionStep: jest.fn(),
    isModifyTransitionStepSuccess$: EMPTY,
    isModifyTransitionStepFailure$: EMPTY,
  } as Partial<DistributorOnboardingFacade>;

  const mockIntegration = {
    integrationId: 'test-integration-id',
    type: IntegrationTypeEnum.Pricing,
    currentTransitionStatus: TransitionStatusEnum.Discovery,
    transitions: [{ transitionId: 'test-transition-id', transitionSteps: [] }],
  } as any as IntegrationDetails;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ReactiveFormsModule],
      declarations: [WorkflowTransitionModalComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: DistributorOnboardingFacade, useValue: facadeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkflowTransitionModalComponent);
    component = fixture.componentInstance;
    component.openModalEvent = new EventEmitter<any>();
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('FormGroup', () => {
    it('should create the formGroup and commentControl correctly', () => {
      expect(component.formGroup).toBeDefined();
      expect(component.commentControl).toBeDefined();
    });

    it('should return undefined commentControl when formGroup is not initialized', () => {
      component.formGroup = undefined as any;

      expect(component.commentControl).toBeUndefined();
    });

    ['', '   ', null, undefined].forEach((value) => {
      it(`should mark comment as required when value is "${value}"`, () => {
        component.formGroup.get('comment')?.setValue(value);

        expect(component.formGroup.get('comment')?.hasError('required')).toBeTruthy();
      });
    });

    it('should mark comment invalid when longer than 500 characters', () => {
      component.formGroup.get('comment')?.setValue('a'.repeat(501));

      expect(component.formGroup.get('comment')?.hasError('maxlength')).toBeTruthy();
    });

    it('should mark formGroup valid when comment is a non-empty string under 500 characters', () => {
      component.formGroup.get('comment')?.setValue('Valid comment.');

      expect(component.formGroup.valid).toBeTruthy();
    });
  });

  describe('isInvalid', () => {
    it('should return true when required error exists and form is submitted', () => {
      component.isFormSubmitted = true;
      component.commentControl?.setValue('');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(true);
    });

    it('should return false when required error exists but form is not submitted', () => {
      component.isFormSubmitted = false;
      component.commentControl?.setValue('');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(false);
    });

    it('should return true when maxlength error exists', () => {
      component.commentControl?.setValue('a'.repeat(501));
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(true);
    });

    it('should return false when control is valid', () => {
      component.commentControl?.setValue('Valid comment.');
      component.commentControl?.updateValueAndValidity();

      expect(component.isInvalid).toBe(false);
    });
  });

  describe('openModalEvent', () => {
    let dialog: HTMLDialogElement;

    beforeEach(() => {
      dialog = document.createElement('dialog');
      dialog.id = 'workflowTransitionModal';
      dialog.showModal = jest.fn();
      document.body.appendChild(dialog);
    });

    afterEach(() => {
      dialog.remove();
    });

    it('should call resetModal and open the modal when event is emitted', () => {
      const resetModalSpy = jest.spyOn(component as any, 'resetModal');

      component.openModalEvent.emit({ operation: OperationEnum.PlaceOnHold, integration: mockIntegration });

      expect(resetModalSpy).toHaveBeenCalled();
      expect(dialog.showModal).toHaveBeenCalled();
    });

    it('should set title, subtitle, submitBtnText and btnColor for PlaceOnHold operation', () => {
      jest.spyOn(translocoServiceStub as TranslocoService, 'translate').mockImplementation((key: string) => key);

      component.openModalEvent.emit({ operation: OperationEnum.PlaceOnHold, integration: mockIntegration });

      expect(component.btnColor).toBe('warning');
      expect(component.title).toContain('placeOnHold');
      expect(component.submitBtnText).toContain('placeOnHold');
    });

    it('should set title, subtitle, submitBtnText and btnColor for Resume operation', () => {
      jest.spyOn(translocoServiceStub as TranslocoService, 'translate').mockImplementation((key: string) => key);

      component.openModalEvent.emit({ operation: OperationEnum.Resume, integration: mockIntegration });

      expect(component.btnColor).toBe('secondary');
      expect(component.title).toContain('resumeIntegration');
      expect(component.submitBtnText).toContain('resumeProgress');
    });

    it('should set title, subtitle, submitBtnText and btnColor for Advance operation', () => {
      jest.spyOn(translocoServiceStub as TranslocoService, 'translate').mockImplementation((key: string) => key);

      component.openModalEvent.emit({ operation: OperationEnum.Advance, integration: mockIntegration });

      expect(component.btnColor).toBe('primary');
      expect(component.title).toContain('advanceIntegration');
    });
  });

  it('should close the modal when cancelBtnClick is called', () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'workflowTransitionModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    component.cancelBtnClick();

    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });

  it('should reset modal state when resetModal is called', () => {
    component.title = 'Test Title';
    component.submitBtnText = 'Test Submit';
    component.integration = mockIntegration;
    component.operation = OperationEnum.PlaceOnHold;
    component.formGroup.get('comment')?.setValue('Test Comment');
    component.isFormSubmitted = true;

    (component as any).resetModal();

    expect(component.title).toBe('');
    expect(component.submitBtnText).toBe('');
    expect(component.integration).toBeNull();
    expect(component.operation).toBeNull();
    expect(component.formGroup.get('comment')?.value).toBeNull();
    expect(component.isFormSubmitted).toBeFalsy();
  });

  describe('submitBtnClick', () => {
    it('should set isFormSubmitted to true and not call facade when form is invalid', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      component.formGroup.get('comment')?.setValue('');

      component.submitBtnClick();

      expect(component.isFormSubmitted).toBeTruthy();
      expect(facade.createComment).not.toHaveBeenCalled();
    });

    it('should call createComment with OnHold status when operation is PlaceOnHold', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      component.operation = OperationEnum.PlaceOnHold;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();

      expect(facade.createComment).toHaveBeenCalledWith(expect.objectContaining({ integrationStatus: 'OnHold' }));
    });

    it('should call createComment with Resumed status when operation is Resume', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      component.operation = OperationEnum.Resume;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();

      expect(facade.createComment).toHaveBeenCalledWith(expect.objectContaining({ integrationStatus: 'Resumed' }));
    });

    it('should call createComment with Completed status when operation is Advance', () => {
      const facade = TestBed.inject(DistributorOnboardingFacade);
      component.operation = OperationEnum.Advance;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();

      expect(facade.createComment).toHaveBeenCalledWith(expect.objectContaining({ integrationStatus: 'Completed' }));
    });

    it('should call markStepCompleted when operation is Advance and comment succeeds', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddCommentSuccess$ = subject.asObservable();
      facade.isAddTransitionSuccess$ = EMPTY;
      facade.isAddTransitionFailure$ = EMPTY;

      const markStepCompletedSpy = jest.spyOn(component as any, 'markStepCompleted');
      component.operation = OperationEnum.Advance;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();
      subject.next();
      tick(100);

      expect(markStepCompletedSpy).toHaveBeenCalled();
    }));

    it('should call updateCurrentStep when operation is PlaceOnHold and comment succeeds', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddCommentSuccess$ = subject.asObservable();
      facade.isModifyTransitionSuccess$ = EMPTY;
      facade.isModifyTransitionFailure$ = EMPTY;

      const updateCurrentStepSpy = jest.spyOn(component as any, 'updateCurrentStep');
      component.operation = OperationEnum.PlaceOnHold;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();
      subject.next();
      tick(100);

      expect(updateCurrentStepSpy).toHaveBeenCalled();
    }));

    it('should set isBusy to false and show error toast when createComment fails', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddCommentFailure$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.operation = OperationEnum.PlaceOnHold;
      component.integration = mockIntegration;
      component.formGroup.get('comment')?.setValue('Test comment');

      component.submitBtnClick();
      subject.next();
      tick(100);

      expect(component.isBusy).toBeFalsy();
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to add comment.', type: 'error' })
      );
    }));
  });

  describe('markStepCompleted', () => {
    it('should call createTransition, close modal and show success toast on transition success', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionSuccess$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);
      const operationCompletedSpy = jest.spyOn(component.operationCompleted, 'emit');

      const dialog = document.createElement('dialog');
      dialog.id = 'workflowTransitionModal';
      dialog.close = jest.fn();
      document.body.appendChild(dialog);

      component.operation = OperationEnum.Advance;
      component.integration = mockIntegration;

      (component as any).markStepCompleted();
      subject.next();
      tick(100);

      expect(facade.createTransition).toHaveBeenCalled();
      expect(dialog.close).toHaveBeenCalled();
      expect(operationCompletedSpy).toHaveBeenCalled();
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Step marked as completed successfully.', type: 'success' })
      );
      dialog.remove();
    }));

    it('should show error toast on transition failure', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isAddTransitionFailure$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.operation = OperationEnum.Advance;
      component.integration = mockIntegration;

      (component as any).markStepCompleted();
      subject.next();
      tick(100);

      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to start the step.', type: 'error' })
      );
    }));
  });

  describe('updateCurrentStep', () => {
    it('should call updateTransition and show PlaceOnHold success toast on modify success', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionSuccess$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      const dialog = document.createElement('dialog');
      dialog.id = 'workflowTransitionModal';
      dialog.close = jest.fn();
      document.body.appendChild(dialog);

      component.operation = OperationEnum.PlaceOnHold;
      component.integration = mockIntegration;

      (component as any).updateCurrentStep();
      subject.next();
      tick(100);

      expect(facade.updateTransition).toHaveBeenCalled();
      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Integration placed on hold successfully.', type: 'success' })
      );
      dialog.remove();
    }));

    it('should show Resume success toast when operation is Resume and modify succeeds', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionSuccess$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      const dialog = document.createElement('dialog');
      dialog.id = 'workflowTransitionModal';
      dialog.close = jest.fn();
      document.body.appendChild(dialog);

      component.operation = OperationEnum.Resume;
      component.integration = mockIntegration;

      (component as any).updateCurrentStep();
      subject.next();
      tick(100);

      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Integration resumed successfully.', type: 'success' })
      );
      dialog.remove();
    }));

    it('should show PlaceOnHold failure toast when modify transition fails', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionFailure$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.operation = OperationEnum.PlaceOnHold;
      component.integration = mockIntegration;

      (component as any).updateCurrentStep();
      subject.next();
      tick(100);

      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to place integration on hold.', type: 'error' })
      );
    }));

    it('should show Resume failure toast when modify transition fails', fakeAsync(() => {
      const subject = new Subject<void>();
      const facade = TestBed.inject(DistributorOnboardingFacade);
      facade.isModifyTransitionFailure$ = subject.asObservable();
      const stateService = TestBed.inject(StateService);

      component.operation = OperationEnum.Resume;
      component.integration = mockIntegration;

      (component as any).updateCurrentStep();
      subject.next();
      tick(100);

      expect(stateService.showToastMessage).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Failed to resume integration.', type: 'error' })
      );
    }));

    describe('Pricing + TestingAndValidation special case', () => {
      const pricingTestingIntegration = {
        integrationId: 'test-id',
        type: IntegrationTypeEnum.Pricing,
        currentTransitionStatus: TransitionStatusEnum.TestingAndValidation,
        transitions: [
          {
            transitionId: 'transition-id',
            transitionSteps: [{ transitionStepId: 'step-id', finishedDateTimeUtc: null }],
          },
        ],
      } as any as IntegrationDetails;

      it('should call updateTransitionStep and show success when currentSubStep is found and step succeeds', fakeAsync(() => {
        const modifySubject = new Subject<void>();
        const stepSuccessSubject = new Subject<void>();
        const facade = TestBed.inject(DistributorOnboardingFacade);
        facade.isModifyTransitionSuccess$ = modifySubject.asObservable();
        facade.isModifyTransitionStepSuccess$ = stepSuccessSubject.asObservable();
        facade.isModifyTransitionStepFailure$ = EMPTY;
        const stateService = TestBed.inject(StateService);

        const dialog = document.createElement('dialog');
        dialog.id = 'workflowTransitionModal';
        dialog.close = jest.fn();
        document.body.appendChild(dialog);

        component.operation = OperationEnum.PlaceOnHold;
        component.integration = pricingTestingIntegration;

        (component as any).updateCurrentStep();
        modifySubject.next();
        tick(100);
        stepSuccessSubject.next();
        tick(100);

        expect(facade.updateTransitionStep).toHaveBeenCalled();
        expect(stateService.showToastMessage).toHaveBeenCalledWith(
          expect.objectContaining({ message: 'Integration placed on hold successfully.', type: 'success' })
        );
        dialog.remove();
      }));

      it('should show error when updateTransitionStep fails', fakeAsync(() => {
        const modifySubject = new Subject<void>();
        const stepFailureSubject = new Subject<void>();
        const facade = TestBed.inject(DistributorOnboardingFacade);
        facade.isModifyTransitionSuccess$ = modifySubject.asObservable();
        facade.isModifyTransitionStepSuccess$ = EMPTY;
        facade.isModifyTransitionStepFailure$ = stepFailureSubject.asObservable();
        const stateService = TestBed.inject(StateService);

        component.operation = OperationEnum.PlaceOnHold;
        component.integration = pricingTestingIntegration;

        (component as any).updateCurrentStep();
        modifySubject.next();
        tick(100);
        stepFailureSubject.next();
        tick(100);

        expect(stateService.showToastMessage).toHaveBeenCalledWith(
          expect.objectContaining({ message: 'Failed to place integration on hold.', type: 'error' })
        );
      }));

      it('should call handleSuccess directly when no unfinished currentSubStep is found', fakeAsync(() => {
        const modifySubject = new Subject<void>();
        const facade = TestBed.inject(DistributorOnboardingFacade);
        facade.isModifyTransitionSuccess$ = modifySubject.asObservable();
        const stateService = TestBed.inject(StateService);

        const dialog = document.createElement('dialog');
        dialog.id = 'workflowTransitionModal';
        dialog.close = jest.fn();
        document.body.appendChild(dialog);

        component.operation = OperationEnum.PlaceOnHold;
        component.integration = {
          ...pricingTestingIntegration,
          transitions: [
            {
              transitionId: 'transition-id',
              transitionSteps: [{ transitionStepId: 'step-id', finishedDateTimeUtc: '2024-01-01' }],
            },
          ],
        } as any;

        (component as any).updateCurrentStep();
        modifySubject.next();
        tick(100);

        expect(facade.updateTransitionStep).not.toHaveBeenCalled();
        expect(stateService.showToastMessage).toHaveBeenCalledWith(expect.objectContaining({ type: 'success' }));
        dialog.remove();
      }));
    });
  });
});
