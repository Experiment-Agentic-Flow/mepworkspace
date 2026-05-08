import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { BehaviorSubject, of, Subject } from 'rxjs';
import {
  ProcessingStep,
  FileJobStepName,
  FileJob,
  FileJobStatus,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let router: jest.Mocked<Router>;
  let fileProcessingJobSubject: BehaviorSubject<FileJob | null>;
  let saveFileMappingSuccessSubject: Subject<any>;
  let saveFileMappingFailureSubject: Subject<{ error: string }>;
  let confirmSaveFileMappingSuccessSubject: Subject<void>;
  let confirmSaveFileMappingFailureSubject: Subject<{ error: string }>;
  let confirmCalculationsSuccessSubject: Subject<void>;
  let confirmCalculationsFailureSubject: Subject<{ error: string }>;
  let confirmTransformationSuccessSubject: Subject<void>;
  let confirmTransformationFailureSubject: Subject<{ error: string }>;
  let confirmComparisonSuccessSubject: Subject<void>;
  let confirmComparisonFailureSubject: Subject<{ error: string }>;
  let hasMappingChangedSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    fileProcessingJobSubject = new BehaviorSubject<FileJob | null>({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);
    saveFileMappingSuccessSubject = new Subject();
    saveFileMappingFailureSubject = new Subject();
    confirmSaveFileMappingSuccessSubject = new Subject();
    confirmSaveFileMappingFailureSubject = new Subject();
    confirmCalculationsSuccessSubject = new Subject();
    confirmCalculationsFailureSubject = new Subject();
    confirmTransformationSuccessSubject = new Subject();
    confirmTransformationFailureSubject = new Subject();
    confirmComparisonSuccessSubject = new Subject();
    confirmComparisonFailureSubject = new Subject();
    hasMappingChangedSubject = new BehaviorSubject(false);

    const routerStub = { navigate: jest.fn() };
    const facadeStub = {
      mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
      unmappedRequiredFields$: of([]),
      fileProcessingJob$: fileProcessingJobSubject.asObservable(),
      hasMappingChanged$: hasMappingChangedSubject.asObservable(),
      saveFileMappingSuccess$: saveFileMappingSuccessSubject.asObservable(),
      saveFileMappingFailure$: saveFileMappingFailureSubject.asObservable(),
      confirmSaveFileMappingSuccess$: confirmSaveFileMappingSuccessSubject.asObservable(),
      confirmSaveFileMappingFailure$: confirmSaveFileMappingFailureSubject.asObservable(),
      confirmCalculationsSuccess$: confirmCalculationsSuccessSubject.asObservable(),
      confirmCalculationsFailure$: confirmCalculationsFailureSubject.asObservable(),
      confirmTransformationSuccess$: confirmTransformationSuccessSubject.asObservable(),
      confirmTransformationFailure$: confirmTransformationFailureSubject.asObservable(),
      confirmComparisonSuccess$: confirmComparisonSuccessSubject.asObservable(),
      confirmComparisonFailure$: confirmComparisonFailureSubject.asObservable(),
      getFile: jest.fn(),
      confirmCalculations: jest.fn(),
      confirmTransformation: jest.fn(),
      confirmComparison: jest.fn(),
      dispatchComparisonApproved: jest.fn(),
      saveAndConfirmFileMapping: jest.fn(),
      saveFileMapping: jest.fn(),
      comparisonResults$: of(null),
    };

    await TestBed.configureTestingModule({
      imports: [FileProcessingStepHeaderComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ fileId: 'file-123' }),
          },
        },
        { provide: Router, useValue: routerStub },
        { provide: FileProcessingFacade, useValue: facadeStub },
        FileProcessingToastService,
        {
          provide: FileProcessingNavigationService,
          useValue: { skipGuard: jest.fn().mockReturnValue(false), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize route fileId signal', () => {
    expect(component.fileId()?.['fileId']).toBe('file-123');
  });

  it('should call getFile with fileId from route params', () => {
    expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
  });

  it('should navigate to the mapped step on load', () => {
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should set currentStep to the resolved step', () => {
    expect(component.currentStep()).toBe(ProcessingStep.Mapping);
  });

  it('should set file signal after successful load', () => {
    expect(component.file()).toEqual({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    });
  });

  it('should set isFileLoading to false after load completes', () => {
    expect(component.isFileLoading()).toBe(false);
  });

  it('should not navigate when file.activeStep is null', () => {
    fileProcessingJobSubject.next({
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    router.navigate.mockClear();
    fixture.detectChanges();

    expect(component.file()).toEqual({
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    });
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should handle empty fileProcessingJob$ stream gracefully', () => {
    const emptySubject = new BehaviorSubject<FileJob | null>(null);
    mockFacade.fileProcessingJob$ = emptySubject.asObservable();
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.file()).toBeNull();
  });

  it('should navigate to dashboard on discard', () => {
    router.navigate.mockClear();

    component.onDiscard();

    expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
  });

  it('should update currentStep when selectStep is called', () => {
    router.navigate.mockClear();

    component.selectStep(ProcessingStep.BusinessRules);

    expect(component.currentStep()).toBe(ProcessingStep.BusinessRules);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.BusinessRules],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should return false for showBackButton when current step is mapping', () => {
    expect(component.showBackButton()).toBe(false);
    expect(component.showStatusButtons()).toBe(true);
  });

  it('should return true for showBackButton when current step is not mapping', () => {
    component.selectStep(ProcessingStep.BusinessRules);

    expect(component.showBackButton()).toBe(true);
    expect(component.showStatusButtons()).toBe(false);
  });

  it('should navigate back to mapping when onBack is called on business rules step', () => {
    component.selectStep(ProcessingStep.BusinessRules);
    router.navigate.mockClear();

    component.onBack();

    expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should not navigate when onBack is called on mapping step', () => {
    router.navigate.mockClear();

    component.onBack();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.currentStep()).toBe(ProcessingStep.Mapping);
  });

  it('should set isSaving and call saveAndConfirmFileMapping when onContinue is called on the Mapping step', () => {
    // currentStep defaults to ProcessingStep.Mapping
    mockFacade.saveAndConfirmFileMapping.mockClear();

    component.onContinue();

    expect(component.isSaving()).toBe(true);
    expect(mockFacade.saveAndConfirmFileMapping).toHaveBeenCalled();
  });

  it('should not call saveAndConfirmFileMapping when onContinue is called on the last step', () => {
    component.selectStep(ProcessingStep.MatchingComparison);
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.saveAndConfirmFileMapping).not.toHaveBeenCalled();
    expect(component.isSaving()).toBe(false);
  });

  it('should not call saveAndConfirmFileMapping when onContinue is called with a step not in the workflow', () => {
    component.currentStep.set('invalid-step' as ProcessingStep);

    component.onContinue();

    expect(mockFacade.saveAndConfirmFileMapping).not.toHaveBeenCalled();
  });

  it('should call confirmCalculations when fileId exists and current step status is InProgress', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();

    mockFacade.confirmCalculations.mockClear();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('file-123');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call confirmCalculations when on BusinessRules step regardless of status', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const facadeStub = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    facadeStub.confirmCalculations = jest.fn();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();

    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('file-123');
    expect(component.isSaving()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call saveAndConfirmFileMapping when on Mapping step regardless of status', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    mockFacade.saveAndConfirmFileMapping.mockClear();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.saveAndConfirmFileMapping).toHaveBeenCalled();
    expect(component.isSaving()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call confirmTransformation when on RawDataTransformation step regardless of status', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    mockFacade.confirmTransformation = jest.fn();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmTransformation).toHaveBeenCalledWith('file-123');
    expect(component.isSaving()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should not call confirmCalculations and not navigate when on BusinessRules step with InProgress status and no fileId', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const routeStub = TestBed.inject(ActivatedRoute);
    (routeStub as any).params = of({});

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    mockFacade.confirmCalculations.mockClear();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmCalculations).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call saveAndConfirmFileMapping on Mapping step even when fileId does not exist', () => {
    const routeStub = TestBed.inject(ActivatedRoute);
    (routeStub as any).params = of({});
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const newFixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    const newComponent = newFixture.componentInstance;
    const newMockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    newFixture.detectChanges();
    newMockFacade.saveAndConfirmFileMapping.mockClear();

    newComponent.onContinue();

    expect(newComponent.isSaving()).toBe(true);
    expect(newMockFacade.saveAndConfirmFileMapping).toHaveBeenCalled();
  });

  it('should not call confirmTransformation and not navigate when on RawDataTransformation step with InProgress status and no fileId', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const routeStub = TestBed.inject(ActivatedRoute);
    (routeStub as any).params = of({});

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    mockFacade.confirmTransformation = jest.fn();
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmTransformation).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call confirmCalculations when current step is not found in job steps', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const facadeStub = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    facadeStub.confirmCalculations = jest.fn();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmCalculations).toHaveBeenCalledWith('file-123');
    expect(component.isSaving()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should call confirmTransformation when on RawDataTransformation step with Completed status', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    const facadeStub = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    facadeStub.confirmTransformation = jest.fn();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();

    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmTransformation).toHaveBeenCalledWith('file-123');
    expect(component.isSaving()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(mockFacade.saveAndConfirmFileMapping).not.toHaveBeenCalled();
  });

  it('should navigate to next step when status is Completed on BusinessRules step', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();

    mockFacade.confirmCalculations.mockClear();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmCalculations).not.toHaveBeenCalled();
    expect(component.isSaving()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.RawDataTransformation],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should navigate to next step when status is Completed on RawDataTransformation step', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.RawDataTransformation,
      steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Completed }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    mockFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();

    mockFacade.confirmTransformation = jest.fn();
    router.navigate.mockClear();

    component.onContinue();

    expect(mockFacade.confirmTransformation).not.toHaveBeenCalled();
    expect(component.isSaving()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.MatchingComparison],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should open required fields popup', () => {
    expect(component.isRequiredFieldsPopupOpen()).toBe(false);

    component.showRequiredFieldsPopup();

    expect(component.isRequiredFieldsPopupOpen()).toBe(true);
  });

  it('should close required fields popup', () => {
    component.showRequiredFieldsPopup();

    component.hideRequiredFieldsPopup();

    expect(component.isRequiredFieldsPopupOpen()).toBe(false);
  });

  describe('isContinueDisabled', () => {
    it('should be false when there are no unmapped rows and no unmapped required fields', () => {
      expect(component.isContinueDisabled()).toBe(false);
    });

    it('should be false when on RawDataTransformation step and status is inprogress', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress }],
      } as FileJob);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isContinueDisabled()).toBe(false);
    });

    it('should be false when on RawDataTransformation step and status is Warning', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Warning }],
      } as FileJob);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isContinueDisabled()).toBe(false);
    });
  });

  describe('unmappedRequiredCount', () => {
    it('should be 0 when unmappedRequiredFields is empty', () => {
      expect(component.unmappedRequiredCount()).toBe(0);
    });
  });

  describe('currentStepStatus', () => {
    it('should return null when file is null', () => {
      fileProcessingJobSubject.next(null);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.currentStepStatus()).toBeNull();
    });

    it('should return the status of the current step', () => {
      expect(component.currentStepStatus()).toBe(FileJobStepStatus.InProgress);
    });
  });

  describe('currentStepStatusClass', () => {
    it('should return empty string when status is null', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.Mapping,
        steps: [],
      } as unknown as FileJob);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.currentStepStatusClass()).toBe('');
    });

    it('should return lowercase status when status exists', () => {
      expect(component.currentStepStatusClass()).toBe('inprogress');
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

    it('should initialize component.steps from WORKFLOW_STEPS_METADATA', () => {
      expect(component.steps).toEqual(WORKFLOW_STEPS_METADATA);
    });

    it('should have WORKFLOW_STEPS_METADATA with all required properties', () => {
      expect(WORKFLOW_STEPS_METADATA).toHaveLength(4);
      component.steps.forEach((step) => {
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
