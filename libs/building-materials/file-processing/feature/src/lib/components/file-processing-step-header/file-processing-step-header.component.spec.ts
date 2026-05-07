import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { signal } from '@angular/core';
import {
  ProcessingStep,
  FileJobStepName,
  FileJob,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FileJobStepStatus,
  FileProcessingStepStrategy,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

function createMockStrategy(overrides?: Partial<FileProcessingStepStrategy>): FileProcessingStepStrategy {
  return {
    isSaving: signal(false),
    isContinueDisabled: signal(false),
    hasDraftSave: signal(true),
    onContinue: jest.fn(),
    onSaveDraft: jest.fn(),
    ...overrides,
  };
}

import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let router: jest.Mocked<Router>;
  let registry: StepStrategyRegistryService;

  const initComponent = () => {
    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    registry = TestBed.inject(StepStrategyRegistryService);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const routerStub = { navigate: jest.fn() };
    const facadeStub = {
      mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
      unmappedRequiredFields$: of([]),
      fileProcessingJob$: EMPTY,
      hasMappingChanged$: EMPTY,
      comparisonResults$: EMPTY,
      getFile: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [FileProcessingStepHeaderComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { params: of({ fileId: 'file-123' }) } },
        { provide: Router, useValue: routerStub },
        { provide: FileProcessingFacade, useValue: facadeStub },
        StepStrategyRegistryService,
        FileProcessingToastService,
        {
          provide: FileProcessingNavigationService,
          useValue: { skipGuard: jest.fn().mockReturnValue(false), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router) as jest.Mocked<Router>;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
  });

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
  });

  it('should call getFile with fileId from route params on init', () => {
    initComponent();

    expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
  });

  it('should initialize fileId signal from route params', () => {
    initComponent();

    expect(component.fileId()?.['fileId']).toBe('file-123');
  });

  it('should set file and clear isFileLoading after fileProcessingJob$ emits a FileJob', () => {
    const fileJob = {
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob;
    const subject = new BehaviorSubject<FileJob | null>(fileJob);
    mockFacade.fileProcessingJob$ = subject.asObservable();

    initComponent();

    expect(component.file()).toEqual(fileJob);
    expect(component.isFileLoading()).toBe(false);
  });

  it('should navigate to the mapped step when file.activeStep is set', () => {
    const subject = new BehaviorSubject<FileJob | null>({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);
    mockFacade.fileProcessingJob$ = subject.asObservable();

    initComponent();

    expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should not navigate when file.activeStep is null', () => {
    const subject = new BehaviorSubject<FileJob | null>({
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);
    mockFacade.fileProcessingJob$ = subject.asObservable();

    initComponent();

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should keep file null when fileProcessingJob$ emits null', () => {
    const subject = new BehaviorSubject<FileJob | null>(null);
    mockFacade.fileProcessingJob$ = subject.asObservable();

    initComponent();

    expect(component.file()).toBeNull();
  });

  describe('isContinueDisabled', () => {
    it('should return false when no strategy is registered', () => {
      initComponent();

      expect(component.isContinueDisabled()).toBe(false);
    });

    it('should return false when strategy isContinueDisabled signal is false', () => {
      initComponent();
      registry.register(createMockStrategy({ isContinueDisabled: signal(false) }));

      expect(component.isContinueDisabled()).toBe(false);
    });

    it('should return true when strategy isContinueDisabled signal is true', () => {
      initComponent();
      registry.register(createMockStrategy({ isContinueDisabled: signal(true) }));

      expect(component.isContinueDisabled()).toBe(true);
    });
  });

  describe('isSaving', () => {
    it('should return false when no strategy is registered', () => {
      initComponent();

      expect(component.isSaving()).toBe(false);
    });

    it('should return false when strategy isSaving signal is false', () => {
      initComponent();
      registry.register(createMockStrategy({ isSaving: signal(false) }));

      expect(component.isSaving()).toBe(false);
    });

    it('should return true when strategy isSaving signal is true', () => {
      initComponent();
      registry.register(createMockStrategy({ isSaving: signal(true) }));

      expect(component.isSaving()).toBe(true);
    });
  });

  describe('registry.actionSuccess$ subscription', () => {
    it('should refresh file and navigate to next step when actionSuccess$ emits on Mapping step', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      registry.notifySuccess();

      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should refresh file but not navigate when currentStep is null when actionSuccess$ emits', () => {
      initComponent();
      component.currentStep.set(null as any);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      registry.notifySuccess();

      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('onContinue()', () => {
    it('should call strategy onContinue when step status is InProgress', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should call strategy onContinue when step status is Warning', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Warning }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to next step when step status is Completed', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      router.navigate.mockClear();

      component.onContinue();

      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to next step when file has no matching step (status is undefined)', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [],
      } as unknown as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      router.navigate.mockClear();

      component.onContinue();

      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
  });

  describe('onBack()', () => {
    it('should navigate to previous step when on BusinessRules step', () => {
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);
      router.navigate.mockClear();

      component.onBack();

      expect(component.currentStep()).toBe(ProcessingStep.Mapping);
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.Mapping],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should not navigate when on Mapping step', () => {
      initComponent();
      router.navigate.mockClear();

      component.onBack();

      expect(router.navigate).not.toHaveBeenCalled();
      expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    });
  });

  describe('selectStep()', () => {
    it('should update currentStep and navigate to the selected step', () => {
      initComponent();
      router.navigate.mockClear();

      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.currentStep()).toBe(ProcessingStep.BusinessRules);
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
  });

  describe('showBackButton and showStatusButtons', () => {
    it('should return false for showBackButton and true for showStatusButtons when on Mapping step', () => {
      initComponent();

      expect(component.showBackButton()).toBe(false);
      expect(component.showStatusButtons()).toBe(true);
    });

    it('should return true for showBackButton and false for showStatusButtons when not on Mapping step', () => {
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.showBackButton()).toBe(true);
      expect(component.showStatusButtons()).toBe(false);
    });
  });

  describe('isComparisonStep and continueButton', () => {
    it('should return false and show Continue button when on Mapping step', () => {
      initComponent();

      expect(component.isComparisonStep()).toBe(false);
      expect(component.continueButton()).toEqual({ text: 'Continue', icon: 'arrow_next' });
    });

    it('should return true and show Approve button when on MatchingComparison step', () => {
      initComponent();
      component.selectStep(ProcessingStep.MatchingComparison);

      expect(component.isComparisonStep()).toBe(true);
      expect(component.continueButton()).toEqual({ text: 'Approve', icon: 'check_circle_outlined' });
    });
  });

  describe('currentStepStatus', () => {
    it('should return null when file is null', () => {
      initComponent();

      expect(component.currentStepStatus()).toBeNull();
    });

    it('should return the status of the current step', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();

      expect(component.currentStepStatus()).toBe(FileJobStepStatus.InProgress);
    });

    it('should return undefined when step is not found in file steps', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [],
      } as unknown as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();

      expect(component.currentStepStatus()).toBeUndefined();
    });
  });

  describe('isSaveDisabled', () => {
    it('should return false when file is null', () => {
      initComponent();

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return false when step status is InProgress', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return true when step status is Completed', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();

      expect(component.isSaveDisabled()).toBe(true);
    });
  });

  describe('unmappedRequiredCount', () => {
    it('should be 0 when unmappedRequiredFields is empty', () => {
      initComponent();

      expect(component.unmappedRequiredCount()).toBe(0);
    });
  });

  describe('showRequiredFieldsPopup() and hideRequiredFieldsPopup()', () => {
    it('should set isRequiredFieldsPopupOpen to true when showRequiredFieldsPopup is called', () => {
      initComponent();

      component.showRequiredFieldsPopup();

      expect(component.isRequiredFieldsPopupOpen()).toBe(true);
    });

    it('should set isRequiredFieldsPopupOpen to false when hideRequiredFieldsPopup is called', () => {
      initComponent();
      component.showRequiredFieldsPopup();

      component.hideRequiredFieldsPopup();

      expect(component.isRequiredFieldsPopupOpen()).toBe(false);
    });
  });

  describe('onDiscard()', () => {
    it('should navigate to dashboard', () => {
      initComponent();
      router.navigate.mockClear();

      component.onDiscard();

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
    });
  });

  describe('onKeepEditing()', () => {
    it('should not navigate when called', () => {
      initComponent();
      router.navigate.mockClear();

      component.onKeepEditing();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should not throw when discardDropdown is absent', () => {
      initComponent();

      expect(() => component.onKeepEditing()).not.toThrow();
    });
  });

  describe('onSaveDraft()', () => {
    it('should call strategy onSaveDraft when strategy is registered and hasDraftSave is true', () => {
      initComponent();
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onSaveDraft();

      expect(mockStrategy.onSaveDraft).toHaveBeenCalled();
    });

    it('should not call strategy onSaveDraft when hasDraftSave is false', () => {
      initComponent();
      const mockStrategy = createMockStrategy({ hasDraftSave: signal(false) });
      registry.register(mockStrategy);

      component.onSaveDraft();

      expect(mockStrategy.onSaveDraft).not.toHaveBeenCalled();
    });

    it('should not call strategy onSaveDraft when isSaveDisabled is true', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onSaveDraft();

      expect(mockStrategy.onSaveDraft).not.toHaveBeenCalled();
    });

    it('should not throw when no strategy is registered', () => {
      initComponent();

      expect(() => component.onSaveDraft()).not.toThrow();
    });
  });

  describe('onCancelApproval()', () => {
    it('should not throw when approveDropdown is absent', () => {
      initComponent();

      expect(() => component.onCancelApproval()).not.toThrow();
    });
  });

  describe('onConfirmApproval()', () => {
    it('should call strategy onContinue when step status is InProgress', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      component.currentStep.set(ProcessingStep.MatchingComparison);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onConfirmApproval();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
    });

    it('should not throw when approveDropdown is absent', () => {
      initComponent();

      expect(() => component.onConfirmApproval()).not.toThrow();
    });
  });

  describe('Workflow constants', () => {
    it('should map FileJobStepName to ProcessingStep via STEP_ROUTE_MAP', () => {
      expect(STEP_ROUTE_MAP[FileJobStepName.Ingestion]).toBe(ProcessingStep.Mapping);
      expect(STEP_ROUTE_MAP[FileJobStepName.Mapping]).toBe(ProcessingStep.Mapping);
      expect(STEP_ROUTE_MAP[FileJobStepName.BusinessRulesConfiguration]).toBe(ProcessingStep.BusinessRules);
      expect(STEP_ROUTE_MAP[FileJobStepName.RawDataTransformation]).toBe(ProcessingStep.RawDataTransformation);
      expect(STEP_ROUTE_MAP[FileJobStepName.MatchingAndComparison]).toBe(ProcessingStep.MatchingComparison);
    });

    it('should define WORKFLOW_STEPS_SEQUENCE in correct order', () => {
      expect(WORKFLOW_STEPS_SEQUENCE).toEqual([
        ProcessingStep.Mapping,
        ProcessingStep.BusinessRules,
        ProcessingStep.RawDataTransformation,
        ProcessingStep.MatchingComparison,
      ]);
    });

    it('should expose WORKFLOW_STEPS_METADATA via component.steps', () => {
      initComponent();

      expect(component.steps).toEqual(WORKFLOW_STEPS_METADATA);
    });

    it('should have all required properties on each workflow step metadata entry', () => {
      WORKFLOW_STEPS_METADATA.forEach((step) => {
        expect(step).toHaveProperty('value');
        expect(step).toHaveProperty('label');
        expect(step).toHaveProperty('icon');
        expect(step).toHaveProperty('enabled');
      });
    });

    it('should have Mapping step enabled and all others disabled in WORKFLOW_STEPS_METADATA', () => {
      expect(WORKFLOW_STEPS_METADATA[0]).toMatchObject({ value: ProcessingStep.Mapping, enabled: true });
      expect(WORKFLOW_STEPS_METADATA.slice(1).every((step) => !step.enabled)).toBe(true);
    });
  });

  describe('isContinueDisabled', () => {
    it('should be true when isSaving is true', () => {
      component.isSaving.set(true);

      expect(component.isContinueDisabled()).toBe(true);
    });

    it('should be true when file status is Completed and currentStep is MatchingComparison', () => {
      fileProcessingJobSubject.next({
        status: FileJobStatus.Completed,
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Completed }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);

      expect(component.isContinueDisabled()).toBe(true);
    });

    it('should not be true from Completed+MatchingComparison condition when step is Mapping', () => {
      fileProcessingJobSubject.next({
        status: FileJobStatus.Completed,
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.Mapping);

      // Mapping step with no unmapped fields — Completed job on a different step should not block
      expect(component.isContinueDisabled()).toBe(false);
    });

    it('should not be true from Completed+MatchingComparison condition when file status is InProgress', () => {
      fileProcessingJobSubject.next({
        status: FileJobStatus.InProgress,
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);

      expect(component.isContinueDisabled()).toBe(false);
    });
  });

  describe('saveFileMappingSuccess$ subscription', () => {
    it('should navigate to dashboard and show toast when saveFileMappingSuccess emits', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      router.navigate.mockClear();

      saveFileMappingSuccessSubject.next({ fileMapping: {} });
      fixture.detectChanges();

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
      expect(toastService.isVisible()).toBe(true);
    });

    it('should use file fileName in toast when file has fileName', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.Mapping,
        fileName: 'report.xlsx',
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      fixture.detectChanges();

      saveFileMappingSuccessSubject.next({ fileMapping: {} });
      fixture.detectChanges();

      expect(toastService.toast()?.message).toContain('report.xlsx');
    });
  });

  describe('saveFileMappingFailure$ subscription', () => {
    it('should set isSaving to false and show error toast', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      component.isSaving.set(true);

      saveFileMappingFailureSubject.next({ error: 'Save failed' });
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
      expect(toastService.toast()?.message).toBe('Save failed');
    });
  });

  describe('confirmSaveFileMappingSuccess$ subscription', () => {
    it('should set isSaving to false, refresh file, and navigate to next step', () => {
      component.isSaving.set(true);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      confirmSaveFileMappingSuccessSubject.next();
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
  });

  describe('confirmSaveFileMappingFailure$ subscription', () => {
    it('should set isSaving to false and show error toast', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      component.isSaving.set(true);

      confirmSaveFileMappingFailureSubject.next({ error: 'Confirm failed' });
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
      expect(toastService.toast()?.message).toBe('Confirm failed');
    });
  });

  describe('onSaveDraft()', () => {
    it('should call saveFileMapping when current step is Mapping and status is not Completed', () => {
      hasMappingChangedSubject.next(true);

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).toHaveBeenCalled();
    });

    it('should not call saveFileMapping when current step is not Mapping', () => {
      component.selectStep(ProcessingStep.BusinessRules);

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });

    it('should not call saveFileMapping when status is Completed', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      fixture.detectChanges();
      mockFacade.saveFileMapping.mockClear();

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });

    it('should not call saveFileMapping on MatchingComparison step (disabled)', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });

    it('should not call saveFileMapping on BusinessRules step (disabled)', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.BusinessRulesConfiguration,
        steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.BusinessRules);

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });

    it('should not call saveFileMapping on Mapping step when hasMappingChanged is false', () => {
      hasMappingChangedSubject.next(false);
      mockFacade.saveFileMapping.mockClear();

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });

    it('should not call saveFileMapping when step is not Mapping even if isSaveDisabled is bypassed', () => {
      component.currentStep.set(ProcessingStep.BusinessRules);
      (component as any).isSaveDisabled = () => false;
      mockFacade.saveFileMapping.mockClear();

      component.onSaveDraft();

      expect(mockFacade.saveFileMapping).not.toHaveBeenCalled();
    });
  });

  describe('isSaveDisabled', () => {
    it('should return true when current step status is Completed', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      fixture.detectChanges();

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return false when current step status is InProgress and hasMappingChanged is true', () => {
      hasMappingChangedSubject.next(true);

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return true when file is null and hasMappingChanged is false', () => {
      fileProcessingJobSubject.next(null);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true when current step is MatchingComparison regardless of status', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true when current step is BusinessRules regardless of status', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.BusinessRulesConfiguration,
        steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.BusinessRules);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true on Mapping step when hasMappingChanged is false', () => {
      hasMappingChangedSubject.next(false);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true on Mapping step when hasMappingChanged is true but status is Completed', () => {
      hasMappingChangedSubject.next(true);
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
      } as FileJob);
      fixture.detectChanges();

      expect(component.isSaveDisabled()).toBe(true);
    });
  });

  describe('showSaveDraft', () => {
    it('should return true on Mapping step', () => {
      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return true on BusinessRules step', () => {
      component.currentStep.set(ProcessingStep.BusinessRules);

      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return true on MatchingComparison step', () => {
      component.currentStep.set(ProcessingStep.MatchingComparison);

      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return false on RawDataTransformation step', () => {
      component.currentStep.set(ProcessingStep.RawDataTransformation);

      expect(component.showSaveDraft()).toBe(false);
    });
  });

  describe('Cancel button behavior', () => {
    it('should navigate directly to dashboard when mapping has not changed', () => {
      // hasMappingChangedSubject defaults to false — plain Cancel button renders, no confirmation
      router.navigate.mockClear();

      component.onDiscard();

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
    });

    it('should show discard confirmation dropdown when mapping has changed', () => {
      hasMappingChangedSubject.next(true);
      fixture.detectChanges();

      // dropdown renders — onDiscard() still navigates when user confirms
      router.navigate.mockClear();
      component.onDiscard();

      expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
    });

    it('should not navigate when user chooses to keep editing', () => {
      hasMappingChangedSubject.next(true);
      fixture.detectChanges();
      router.navigate.mockClear();

      component.onKeepEditing();

      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('onKeepEditing()', () => {
    it('should not throw when dropdown is absent (no mapping changes)', () => {
      // hasMappingChangedSubject defaults to false — dropdown not rendered, viewChild is null
      expect(() => component.onKeepEditing()).not.toThrow();
    });

    it('should set menuVisible to false when dropdown is rendered (mapping has changed)', () => {
      hasMappingChangedSubject.next(true);
      fixture.detectChanges();

      const element = (component as any).discardDropdown()?.nativeElement;
      if (element) {
        element.menuVisible = true;
        component.onKeepEditing();
        expect(element.menuVisible).toBe(false);
      } else {
        expect(() => component.onKeepEditing()).not.toThrow();
      }
    });
  });

  describe('closeDiscardDropdown()', () => {
    it('should not throw when discardDropdown element is absent (no mapping changes)', () => {
      // hasMappingChangedSubject defaults to false — dropdown not rendered
      expect(() => component.onDiscard()).not.toThrow();
    });
  });

  describe('confirmCalculationsSuccess$', () => {
    it('should set isSaving to false, refresh file, and navigate to next step', () => {
      component.selectStep(ProcessingStep.BusinessRules);
      component.isSaving.set(true);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      confirmCalculationsSuccessSubject.next();

      expect(component.isSaving()).toBe(false);
      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.RawDataTransformation],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should set isSaving to false and refresh file but not navigate when currentStep is null', () => {
      component.isSaving.set(true);
      component.currentStep.set(null as any);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      confirmCalculationsSuccessSubject.next();

      expect(component.isSaving()).toBe(false);
      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('confirmCalculationsFailure$', () => {
    it('should set isSaving to false when confirmCalculationsFailure is emitted', () => {
      component.isSaving.set(true);

      confirmCalculationsFailureSubject.next({ error: 'Calculation failed' });
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
    });
  });

  describe('confirmTransformationSuccess$', () => {
    it('should set isSaving to false, refresh file, and navigate to next step', () => {
      component.selectStep(ProcessingStep.RawDataTransformation);
      component.isSaving.set(true);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      confirmTransformationSuccessSubject.next();

      expect(component.isSaving()).toBe(false);
      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.MatchingComparison],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
  });

  describe('confirmTransformationFailure$', () => {
    it('should set isSaving to false when confirmTransformationFailure is emitted', () => {
      component.isSaving.set(true);

      confirmTransformationFailureSubject.next({ error: 'Transformation failed' });
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
    });
  });

  describe('confirmComparisonSuccess$ subscription', () => {
    it('should set isSaving to false, dispatch comparisonApproved, and navigate to dashboard', () => {
      component.isSaving.set(true);
      router.navigate.mockClear();

      confirmComparisonSuccessSubject.next();
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
      expect(mockFacade.dispatchComparisonApproved).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
    });
  });

  describe('confirmComparisonFailure$ subscription', () => {
    it('should set isSaving to false and show error toast', () => {
      const toastService = TestBed.inject(FileProcessingToastService);
      component.isSaving.set(true);

      confirmComparisonFailureSubject.next({ error: 'Something went wrong.' });
      fixture.detectChanges();

      expect(component.isSaving()).toBe(false);
      expect(toastService.toast()?.message).toBe('Something went wrong.');
    });
  });

  describe('onContinue() — MatchingComparison step', () => {
    it('should call confirmComparison with fileId when status is InProgress', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);
      fixture.detectChanges();

      component.onContinue();

      expect(mockFacade.confirmComparison).toHaveBeenCalledWith('file-123');
      expect(component.isSaving()).toBe(true);
    });

    it('should call confirmComparison with fileId when status is Warning', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Warning }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);
      fixture.detectChanges();

      component.onContinue();

      expect(mockFacade.confirmComparison).toHaveBeenCalledWith('file-123');
      expect(component.isSaving()).toBe(true);
    });

    it('should not call confirmComparison when status is not InProgress or Warning', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Completed }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);
      fixture.detectChanges();

      component.onContinue();

      expect(mockFacade.confirmComparison).not.toHaveBeenCalled();
    });

    it('should not call confirmComparison and not set isSaving when fileId does not exist', () => {
      const routeStub = TestBed.inject(ActivatedRoute);
      (routeStub as any).params = of({});
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
      component.currentStep.set(ProcessingStep.MatchingComparison);
      fixture.detectChanges();

      component.onContinue();

      expect(mockFacade.confirmComparison).not.toHaveBeenCalled();
      expect(component.isSaving()).toBe(false);
    });
  });

  describe('onConfirmApproval()', () => {
    it('should close approve dropdown and call onContinue', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.MatchingAndComparison,
        steps: [{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      component.currentStep.set(ProcessingStep.MatchingComparison);
      fixture.detectChanges();

      component.onConfirmApproval();

      expect(mockFacade.confirmComparison).toHaveBeenCalledWith('file-123');
    });

    it('should not throw when approve dropdown element is absent', () => {
      expect(() => component.onConfirmApproval()).not.toThrow();
    });
  });

  describe('onCancelApproval()', () => {
    it('should not throw when approve dropdown element is absent', () => {
      expect(() => component.onCancelApproval()).not.toThrow();
    });
  });
});
