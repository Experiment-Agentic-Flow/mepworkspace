import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { signal, Signal } from '@angular/core';
import {
  ProcessingStep,
  FileJobStepName,
  FileJob,
  FileJobStatus,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FileJobStepStatus,
  FileProcessingStepStrategy,
  ComparisonProductStatus,
  MappingStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingStepStateService } from '../../services/file-processing-step-state.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';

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

function createMockStrategyWithComparisonFilter(): FileProcessingStepStrategy {
  const _filter = signal<Set<string>>(new Set());
  const ALL = new Set([
    ComparisonProductStatus.New,
    ComparisonProductStatus.Updated,
    ComparisonProductStatus.Unchanged,
  ]);
  return {
    ...createMockStrategy(),
    statusFilter: _filter.asReadonly(),
    onFilterToggle: (s: string) => {
      const next = new Set(_filter());
      next.has(s) ? next.delete(s) : next.add(s);
      _filter.set(next);
    },
    onSelectAllFilters: () => {
      const cur = _filter();
      const allActive = cur.size === ALL.size && [...ALL].every((s) => cur.has(s));
      _filter.set(allActive ? new Set() : new Set(ALL));
    },
  };
}

function createMockStrategyWithMappingFilter(): FileProcessingStepStrategy {
  const _filter = signal<Set<string>>(new Set());
  return {
    ...createMockStrategy(),
    statusFilter: _filter.asReadonly(),
    onFilterToggle: (s: string) => {
      const next = new Set(_filter());
      next.has(s) ? next.delete(s) : next.add(s);
      _filter.set(next);
    },
  };
}

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let router: jest.Mocked<Router>;
  let registry: StepStrategyRegistryService;
  let primaryKeyTargetFieldsSubject: BehaviorSubject<string[]>;
  let pendingCalculationFieldsSubject: BehaviorSubject<string[]>;
  let hasBusinessRulesChangedSubject: BehaviorSubject<boolean>;
  let stepStateService: {
    currentStep: Signal<ProcessingStep>;
    currentStepStatus: Signal<FileJobStepStatus | null>;
    setCurrentStep: jest.Mock;
    setCurrentStepStatus: (status: FileJobStepStatus | null) => void;
    isStepCompleted: Signal<boolean>;
  };
  let permissionService: { isReadOnly: ReturnType<typeof signal>; canEdit: ReturnType<typeof signal> };

  const initComponent = () => {
    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    registry = TestBed.inject(StepStrategyRegistryService);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    primaryKeyTargetFieldsSubject = new BehaviorSubject<string[]>([]);
    pendingCalculationFieldsSubject = new BehaviorSubject<string[]>([]);
    hasBusinessRulesChangedSubject = new BehaviorSubject<boolean>(false);

    const _currentStep = signal(ProcessingStep.Mapping);
    const _currentStepStatus = signal<FileJobStepStatus | null>(null);
    stepStateService = {
      currentStep: _currentStep.asReadonly(),
      currentStepStatus: _currentStepStatus.asReadonly(),
      setCurrentStep: jest.fn().mockImplementation((step: ProcessingStep) => _currentStep.set(step)),
      setCurrentStepStatus: (status: FileJobStepStatus | null) => _currentStepStatus.set(status),
      isStepCompleted: signal(false),
    };
    permissionService = {
      isReadOnly: signal(false),
      canEdit: signal(true),
    };

    const routerStub = { navigate: jest.fn() };
    const facadeStub = {
      mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
      unmappedRequiredFields$: of([]),
      primaryKeyTargetFields$: primaryKeyTargetFieldsSubject.asObservable(),
      pendingCalculationFields$: pendingCalculationFieldsSubject.asObservable(),
      fileProcessingJob$: EMPTY,
      hasMappingChanged$: EMPTY,
      hasBusinessRulesChanged$: hasBusinessRulesChangedSubject.asObservable(),
      comparisonResults$: EMPTY,
      setPendingCalculationFields: jest.fn(),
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
        FileProcessingStepLoadingService,
        { provide: FileProcessingStepStateService, useValue: stepStateService },
        { provide: FileProcessingPermissionService, useValue: permissionService },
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

  it('should navigate to the mapped step when file.activeStep is set and no child route is active', () => {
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

  it('should not navigate to activeStep when a child route is already active (dropdown navigation)', async () => {
    TestBed.resetTestingModule();
    const routerStub = { navigate: jest.fn() };
    const fileJob = {
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress }],
    } as FileJob;
    const facadeStub = {
      mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
      unmappedRequiredFields$: of([]),
      primaryKeyTargetFields$: primaryKeyTargetFieldsSubject.asObservable(),
      pendingCalculationFields$: pendingCalculationFieldsSubject.asObservable(),
      fileProcessingJob$: of(fileJob),
      hasMappingChanged$: EMPTY,
      hasBusinessRulesChanged$: EMPTY,
      comparisonResults$: EMPTY,
      getFile: jest.fn(),
    };
    await TestBed.configureTestingModule({
      imports: [FileProcessingStepHeaderComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ fileId: 'file-123' }),
            firstChild: { snapshot: { url: [{ path: ProcessingStep.BusinessRules }] } },
          },
        },
        { provide: Router, useValue: routerStub },
        { provide: FileProcessingFacade, useValue: facadeStub },
        StepStrategyRegistryService,
        FileProcessingToastService,
        FileProcessingStepLoadingService,
        { provide: FileProcessingStepStateService, useValue: stepStateService },
        { provide: FileProcessingPermissionService, useValue: permissionService },
        {
          provide: FileProcessingNavigationService,
          useValue: { skipGuard: jest.fn().mockReturnValue(false), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
        },
      ],
    }).compileComponents();

    const f = TestBed.createComponent(FileProcessingStepHeaderComponent);
    f.detectChanges();

    expect(routerStub.navigate).not.toHaveBeenCalled();
    expect(f.componentInstance.currentStep()).toBe(ProcessingStep.BusinessRules);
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

  describe('resolveNavigationStep() for failed jobs', () => {
    it('should navigate to RawDataTransformation when RawDataTransformation step failed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Failed },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.RawDataTransformation],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to Mapping (previous completed step) when BusinessRulesConfiguration failed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Failed },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.Mapping],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to RawDataTransformation (previous completed step) when MatchingAndComparison failed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Failed },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.RawDataTransformation],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to Mapping when Ingestion failed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [{ name: FileJobStepName.Ingestion, status: FileJobStepStatus.Failed }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.Mapping],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should fall back to Mapping when BusinessRulesConfiguration failed and no previous step is completed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Failed }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.Mapping],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to BusinessRules when MatchingAndComparison failed and RawDataTransformation also failed', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Failed },
          { name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Failed },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should accept Warning status as a completed step when finding previous step', () => {
      // Arrange
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Warning },
          { name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Failed },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.RawDataTransformation],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should fall back to activeStep when no step in steps array has Failed status', () => {
      // Arrange — steps contain no Failed entry; activeStep is the fallback
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.RawDataTransformation],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to Mapping when Failed job has no Failed step and no activeStep', () => {
      // Arrange — neither steps nor activeStep can resolve a failed step name
      const subject = new BehaviorSubject<FileJob | null>({
        status: FileJobStatus.Failed,
        steps: [
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress },
        ],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();

      // Act
      initComponent();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.Mapping],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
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

  describe('isPrimaryKeyMissing', () => {
    it('should return true when primaryKeyTargetFields is empty', () => {
      initComponent();

      expect(component.isPrimaryKeyMissing()).toBe(true);
    });

    it('should return false when primaryKeyTargetFields has at least one field', () => {
      primaryKeyTargetFieldsSubject.next(['GTIN']);
      initComponent();

      expect(component.isPrimaryKeyMissing()).toBe(false);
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
      stepStateService.setCurrentStep(null as any);
      router.navigate.mockClear();
      mockFacade.getFile.mockClear();

      registry.notifySuccess();

      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('onContinue()', () => {
    it('should call strategy onContinue when step status is InProgress', () => {
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.InProgress);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should call strategy onContinue when step status is Warning', () => {
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.Warning);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should navigate to next step when step status is Completed', () => {
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.Completed);
      router.navigate.mockClear();

      component.onContinue();

      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });

    it('should navigate to next step when file has no matching step (status is null)', () => {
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

  describe('isBusinessRulesStep', () => {
    it('should return false when on Mapping step', () => {
      initComponent();

      expect(component.isBusinessRulesStep()).toBe(false);
    });

    it('should return true when on BusinessRules step', () => {
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.isBusinessRulesStep()).toBe(true);
    });
  });

  describe('businessRulesPendingCount', () => {
    it('should be 0 when pendingCalculationFields$ emits empty array', () => {
      initComponent();

      expect(component.businessRulesPendingCount()).toBe(0);
    });

    it('should reflect the number of fields emitted by pendingCalculationFields$', () => {
      pendingCalculationFieldsSubject.next(['GTIN', 'UPC', 'PRICE']);
      initComponent();

      expect(component.businessRulesPendingCount()).toBe(3);
    });

    it('should update reactively when pendingCalculationFields$ emits a new value', () => {
      initComponent();

      pendingCalculationFieldsSubject.next(['GTIN']);

      expect(component.businessRulesPendingCount()).toBe(1);
    });

    it('should return 0 after pendingCalculationFields$ emits empty array following a non-empty emit', () => {
      pendingCalculationFieldsSubject.next(['GTIN']);
      initComponent();

      pendingCalculationFieldsSubject.next([]);

      expect(component.businessRulesPendingCount()).toBe(0);
    });
  });

  describe('businessRulesPendingFields', () => {
    it('should be empty array when pendingCalculationFields$ emits empty array', () => {
      initComponent();

      expect(component.businessRulesPendingFields()).toEqual([]);
    });

    it('should reflect the fields emitted by pendingCalculationFields$', () => {
      pendingCalculationFieldsSubject.next(['GTIN', 'UPC']);
      initComponent();

      expect(component.businessRulesPendingFields()).toEqual(['GTIN', 'UPC']);
    });

    it('should update reactively when pendingCalculationFields$ emits a new value', () => {
      initComponent();

      pendingCalculationFieldsSubject.next(['FIELD_A', 'FIELD_B']);

      expect(component.businessRulesPendingFields()).toEqual(['FIELD_A', 'FIELD_B']);
    });
  });

  describe('currentStepStatus', () => {
    it('should return null when file is null', () => {
      initComponent();

      expect(component.currentStepStatus()).toBeNull();
    });

    it('should return the status of the current step', () => {
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.InProgress);

      expect(component.currentStepStatus()).toBe(FileJobStepStatus.InProgress);
    });

    it('should return null when step is not found in file steps', () => {
      initComponent();

      expect(component.currentStepStatus()).toBeNull();
    });
  });

  describe('isSaveDisabled', () => {
    it('should return false when file is null and hasMappingChanged is true', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return false when step status is InProgress and hasMappingChanged is true', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.InProgress);

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return true when step status is Completed and isReadOnly', () => {
      permissionService.isReadOnly = signal(true);
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.Completed);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true when current step is MatchingComparison regardless of status', () => {
      initComponent();
      component.selectStep(ProcessingStep.MatchingComparison);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true when current step is BusinessRules and hasBusinessRulesChanged is false', () => {
      hasBusinessRulesChangedSubject.next(false);
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return true when on Mapping step and hasMappingChanged is false', () => {
      mockFacade.hasMappingChanged$ = of(false);
      initComponent();

      expect(component.isSaveDisabled()).toBe(true);
    });

    it('should return false when on Mapping step and hasMappingChanged is true', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();

      expect(component.isSaveDisabled()).toBe(false);
    });
  });

  describe('unmappedRequiredCount', () => {
    it('should be 0 when unmappedRequiredFields is empty', () => {
      initComponent();

      expect(component.unmappedRequiredCount()).toBe(0);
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

  describe('onSaveDraft()', () => {
    it('should call strategy onSaveDraft when strategy is registered and hasDraftSave is true', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onSaveDraft();

      expect(mockStrategy.onSaveDraft).toHaveBeenCalled();
    });

    it('should not call strategy onSaveDraft when hasDraftSave is false', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();
      const mockStrategy = createMockStrategy({ hasDraftSave: signal(false) });
      registry.register(mockStrategy);

      component.onSaveDraft();

      expect(mockStrategy.onSaveDraft).not.toHaveBeenCalled();
    });

    it('should not call strategy onSaveDraft when isSaveDisabled is true', () => {
      mockFacade.hasMappingChanged$ = of(false);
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

  describe('onConfirmApproval()', () => {
    it('should call strategy onContinue when step status is InProgress', () => {
      initComponent();
      stepStateService.setCurrentStep(ProcessingStep.MatchingComparison);
      stepStateService.setCurrentStepStatus(FileJobStepStatus.InProgress);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onConfirmApproval();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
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

  describe('showSaveDraft', () => {
    it('should return true when on Mapping step', () => {
      initComponent();

      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return true when on BusinessRules step', () => {
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return true when on MatchingComparison step', () => {
      initComponent();
      component.selectStep(ProcessingStep.MatchingComparison);

      expect(component.showSaveDraft()).toBe(true);
    });

    it('should return false when on RawDataTransformation step', () => {
      initComponent();
      component.selectStep(ProcessingStep.RawDataTransformation);

      expect(component.showSaveDraft()).toBe(false);
    });
  });

  describe('stepLoadingService', () => {
    it('should expose stepLoadingService on the component', () => {
      initComponent();

      expect(component.stepLoadingService).toBeTruthy();
    });

    it('stepLoadingService.isLoading() should be false by default', () => {
      initComponent();

      expect(component.stepLoadingService.isLoading()).toBe(false);
    });

    it('stepLoadingService.isLoading() should be true after markLoading is called', () => {
      initComponent();
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);

      stepLoadingService.markLoading();

      expect(component.stepLoadingService.isLoading()).toBe(true);
    });

    it('stepLoadingService.isLoading() should return to false after markLoaded is called', () => {
      initComponent();
      const stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
      stepLoadingService.markLoading();

      stepLoadingService.markLoaded();

      expect(component.stepLoadingService.isLoading()).toBe(false);
    });
  });

  describe('refreshFile() null guard', () => {
    it('should not call getFile when fileId is absent from route params', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [FileProcessingStepHeaderComponent],
        providers: [
          provideRouter([]),
          { provide: ActivatedRoute, useValue: { params: of({}) } },
          { provide: Router, useValue: { navigate: jest.fn() } },
          {
            provide: FileProcessingFacade,
            useValue: {
              mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
              unmappedRequiredFields$: of([]),
              primaryKeyTargetFields$: of([]),
              fileProcessingJob$: EMPTY,
              hasMappingChanged$: EMPTY,
              hasBusinessRulesChanged$: EMPTY,
              comparisonResults$: EMPTY,
              pendingCalculationFields$: pendingCalculationFieldsSubject.asObservable(),
              setPendingCalculationFields: jest.fn(),
              getFile: jest.fn(),
            },
          },
          StepStrategyRegistryService,
          FileProcessingToastService,
          FileProcessingStepLoadingService,
          { provide: FileProcessingStepStateService, useValue: stepStateService },
          { provide: FileProcessingPermissionService, useValue: permissionService },
          {
            provide: FileProcessingNavigationService,
            useValue: { skipGuard: jest.fn(), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
          },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(FileProcessingStepHeaderComponent);
      f.detectChanges();
      const localFacade = TestBed.inject(FileProcessingFacade) as jest.Mocked<FileProcessingFacade>;
      const localRegistry = TestBed.inject(StepStrategyRegistryService);
      (localFacade.getFile as jest.Mock).mockClear();

      localRegistry.notifySuccess();

      expect(localFacade.getFile).not.toHaveBeenCalled();
    });

    it('should call getFile when fileId is present and actionSuccess$ emits', () => {
      const subject = new BehaviorSubject<FileJob | null>({
        activeStep: FileJobStepName.Mapping,
        steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
      } as FileJob);
      mockFacade.fileProcessingJob$ = subject.asObservable();
      initComponent();
      mockFacade.getFile.mockClear();

      registry.notifySuccess();

      expect(mockFacade.getFile).toHaveBeenCalledWith('file-123');
    });
  });

  describe('comparison status filter', () => {
    describe('initial state', () => {
      it('isNewFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isNewFilterActive()).toBe(false);
      });

      it('isUpdatedFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isUpdatedFilterActive()).toBe(false);
      });

      it('isUnchangedFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isUnchangedFilterActive()).toBe(false);
      });

      it('isTotalFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isTotalFilterActive()).toBe(false);
      });
    });

    describe('onStatusFilterClick()', () => {
      it('should activate New filter when clicked once', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onStatusFilterClick(ComparisonProductStatus.New);

        expect(component.isNewFilterActive()).toBe(true);
        expect(component.isUpdatedFilterActive()).toBe(false);
        expect(component.isUnchangedFilterActive()).toBe(false);
      });

      it('should deactivate New filter when clicked twice (toggle off)', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());
        component.onStatusFilterClick(ComparisonProductStatus.New);

        component.onStatusFilterClick(ComparisonProductStatus.New);

        expect(component.isNewFilterActive()).toBe(false);
      });

      it('should activate Updated filter independently', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onStatusFilterClick(ComparisonProductStatus.Updated);

        expect(component.isUpdatedFilterActive()).toBe(true);
        expect(component.isNewFilterActive()).toBe(false);
      });

      it('should activate Unchanged filter independently', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onStatusFilterClick(ComparisonProductStatus.Unchanged);

        expect(component.isUnchangedFilterActive()).toBe(true);
        expect(component.isNewFilterActive()).toBe(false);
      });

      it('should allow multiple filters active at the same time', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onStatusFilterClick(ComparisonProductStatus.New);
        component.onStatusFilterClick(ComparisonProductStatus.Updated);

        expect(component.isNewFilterActive()).toBe(true);
        expect(component.isUpdatedFilterActive()).toBe(true);
        expect(component.isUnchangedFilterActive()).toBe(false);
        expect(component.isTotalFilterActive()).toBe(false);
      });

      it('should set isTotalFilterActive when all 3 filters are individually activated', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onStatusFilterClick(ComparisonProductStatus.New);
        component.onStatusFilterClick(ComparisonProductStatus.Updated);
        component.onStatusFilterClick(ComparisonProductStatus.Unchanged);

        expect(component.isTotalFilterActive()).toBe(true);
      });
    });

    describe('onTotalFilterClick()', () => {
      it('should activate all 3 filters when none are selected', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());

        component.onTotalFilterClick();

        expect(component.isNewFilterActive()).toBe(true);
        expect(component.isUpdatedFilterActive()).toBe(true);
        expect(component.isUnchangedFilterActive()).toBe(true);
        expect(component.isTotalFilterActive()).toBe(true);
      });

      it('should activate all 3 filters when only some are selected', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());
        component.onStatusFilterClick(ComparisonProductStatus.New);

        component.onTotalFilterClick();

        expect(component.isTotalFilterActive()).toBe(true);
      });

      it('should deselect all when all 3 are already active (toggle off)', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());
        component.onTotalFilterClick();

        component.onTotalFilterClick();

        expect(component.isNewFilterActive()).toBe(false);
        expect(component.isUpdatedFilterActive()).toBe(false);
        expect(component.isUnchangedFilterActive()).toBe(false);
        expect(component.isTotalFilterActive()).toBe(false);
      });
    });

    describe('registry.clear() resets filters', () => {
      it('should reset all filter states to false after registry.clear()', () => {
        initComponent();
        registry.register(createMockStrategyWithComparisonFilter());
        component.onTotalFilterClick();

        registry.clear();

        expect(component.isNewFilterActive()).toBe(false);
        expect(component.isUpdatedFilterActive()).toBe(false);
        expect(component.isUnchangedFilterActive()).toBe(false);
        expect(component.isTotalFilterActive()).toBe(false);
      });
    });
  });

  describe('mapping status filter', () => {
    describe('initial state', () => {
      it('isMappedFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isMappedFilterActive()).toBe(false);
      });

      it('isUnmappedFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isUnmappedFilterActive()).toBe(false);
      });

      it('isIgnoredFilterActive should be false with no explicit selection', () => {
        initComponent();

        expect(component.isIgnoredFilterActive()).toBe(false);
      });
    });

    describe('onMappingFilterClick()', () => {
      it('should activate Mapped filter when clicked once', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());

        component.onMappingFilterClick(MappingStepStatus.Mapped);

        expect(component.isMappedFilterActive()).toBe(true);
        expect(component.isUnmappedFilterActive()).toBe(false);
        expect(component.isIgnoredFilterActive()).toBe(false);
      });

      it('should deactivate Mapped filter when clicked twice (toggle off)', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());
        component.onMappingFilterClick(MappingStepStatus.Mapped);

        component.onMappingFilterClick(MappingStepStatus.Mapped);

        expect(component.isMappedFilterActive()).toBe(false);
      });

      it('should activate Unmapped filter independently', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());

        component.onMappingFilterClick(MappingStepStatus.Unmapped);

        expect(component.isUnmappedFilterActive()).toBe(true);
        expect(component.isMappedFilterActive()).toBe(false);
      });

      it('should activate Ignored filter independently', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());

        component.onMappingFilterClick(MappingStepStatus.Ignored);

        expect(component.isIgnoredFilterActive()).toBe(true);
        expect(component.isMappedFilterActive()).toBe(false);
      });

      it('should allow multiple filters active at the same time', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());

        component.onMappingFilterClick(MappingStepStatus.Mapped);
        component.onMappingFilterClick(MappingStepStatus.Unmapped);

        expect(component.isMappedFilterActive()).toBe(true);
        expect(component.isUnmappedFilterActive()).toBe(true);
        expect(component.isIgnoredFilterActive()).toBe(false);
      });
    });

    describe('registry.clear() resets mapping filters', () => {
      it('should reset all mapping filter signals to false after registry.clear()', () => {
        initComponent();
        registry.register(createMockStrategyWithMappingFilter());
        component.onMappingFilterClick(MappingStepStatus.Mapped);
        component.onMappingFilterClick(MappingStepStatus.Unmapped);

        registry.clear();

        expect(component.isMappedFilterActive()).toBe(false);
        expect(component.isUnmappedFilterActive()).toBe(false);
        expect(component.isIgnoredFilterActive()).toBe(false);
      });
    });
  });

  describe('isReadOnly', () => {
    it('should return false when permissionService.isReadOnly is false', () => {
      permissionService.isReadOnly = signal(false);
      initComponent();

      expect(component.isReadOnly()).toBe(false);
    });

    it('should return true when permissionService.isReadOnly is true', () => {
      permissionService.isReadOnly = signal(true);
      initComponent();

      expect(component.isReadOnly()).toBe(true);
    });
  });

  describe('hasBusinessRulesChanged', () => {
    it('should return false when facade emits false', () => {
      hasBusinessRulesChangedSubject.next(false);
      initComponent();

      expect(component.hasBusinessRulesChanged()).toBe(false);
    });

    it('should return true when facade emits true', () => {
      hasBusinessRulesChangedSubject.next(true);
      initComponent();

      expect(component.hasBusinessRulesChanged()).toBe(true);
    });

    it('should update reactively when facade emits new value', () => {
      initComponent();

      hasBusinessRulesChangedSubject.next(true);

      expect(component.hasBusinessRulesChanged()).toBe(true);
    });
  });

  describe('hasUnsavedChanges', () => {
    it('should return hasMappingChanged when on Mapping step', () => {
      mockFacade.hasMappingChanged$ = of(true);
      initComponent();

      expect(component.hasUnsavedChanges()).toBe(true);
    });

    it('should return false when on Mapping step and hasMappingChanged is false', () => {
      mockFacade.hasMappingChanged$ = of(false);
      initComponent();

      expect(component.hasUnsavedChanges()).toBe(false);
    });

    it('should return hasBusinessRulesChanged when on BusinessRules step', () => {
      hasBusinessRulesChangedSubject.next(true);
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.hasUnsavedChanges()).toBe(true);
    });

    it('should return false when on BusinessRules step and hasBusinessRulesChanged is false', () => {
      hasBusinessRulesChangedSubject.next(false);
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.hasUnsavedChanges()).toBe(false);
    });

    it('should return false when on MatchingComparison step', () => {
      mockFacade.hasMappingChanged$ = of(true);
      hasBusinessRulesChangedSubject.next(true);
      initComponent();
      component.selectStep(ProcessingStep.MatchingComparison);

      expect(component.hasUnsavedChanges()).toBe(false);
    });

    it('should return false when on RawDataTransformation step', () => {
      mockFacade.hasMappingChanged$ = of(true);
      hasBusinessRulesChangedSubject.next(true);
      initComponent();
      component.selectStep(ProcessingStep.RawDataTransformation);

      expect(component.hasUnsavedChanges()).toBe(false);
    });
  });

  describe('onConfirmBack()', () => {
    it('should call setSkipGuard and navigate to previous step', () => {
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);
      router.navigate.mockClear();
      const navService = TestBed.inject(FileProcessingNavigationService);
      (navService.setSkipGuard as jest.Mock).mockClear();

      component.onConfirmBack();

      expect(navService.setSkipGuard).toHaveBeenCalled();
      expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    });

    it('should not navigate when on Mapping step', () => {
      initComponent();
      router.navigate.mockClear();

      component.onConfirmBack();

      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe('onConfirmContinue()', () => {
    it('should call onContinue', () => {
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.InProgress);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);

      component.onConfirmContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
    });
  });

  describe('isSaveDisabled - BusinessRules step', () => {
    it('should return false when on BusinessRules step and hasBusinessRulesChanged is true', () => {
      hasBusinessRulesChangedSubject.next(true);
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.isSaveDisabled()).toBe(false);
    });

    it('should return true when on BusinessRules step and hasBusinessRulesChanged is false', () => {
      hasBusinessRulesChangedSubject.next(false);
      initComponent();
      component.selectStep(ProcessingStep.BusinessRules);

      expect(component.isSaveDisabled()).toBe(true);
    });
  });

  describe('onContinue() with hasUnsavedChanges', () => {
    it('should call strategy onContinue when status is Completed but hasUnsavedChanges is true and not readOnly', () => {
      mockFacade.hasMappingChanged$ = of(true);
      permissionService.isReadOnly = signal(false);
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.Completed);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).toHaveBeenCalled();
    });

    it('should navigate to next step when status is Completed and isReadOnly is true', () => {
      mockFacade.hasMappingChanged$ = of(true);
      permissionService.isReadOnly = signal(true);
      initComponent();
      stepStateService.setCurrentStepStatus(FileJobStepStatus.Completed);
      const mockStrategy = createMockStrategy();
      registry.register(mockStrategy);
      router.navigate.mockClear();

      component.onContinue();

      expect(mockStrategy.onContinue).not.toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith(
        [ProcessingStep.BusinessRules],
        expect.objectContaining({ relativeTo: expect.anything() })
      );
    });
  });

  describe('currentStep initialization from active child route (refresh)', () => {
    const setupWithFirstChild = async (
      firstChildPath: string | null,
      fileActiveStep: FileJobStepName | null = null
    ) => {
      jest.resetAllMocks();
      TestBed.resetTestingModule();
      const routerStub = { navigate: jest.fn() };
      const facadeStub = {
        mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
        unmappedRequiredFields$: of([]),
        primaryKeyTargetFields$: of([]),
        pendingCalculationFields$: of([]),
        fileProcessingJob$: of({
          activeStep: fileActiveStep,
          steps: [],
        } as unknown as FileJob),
        hasMappingChanged$: EMPTY,
        hasBusinessRulesChanged$: EMPTY,
        comparisonResults$: EMPTY,
        getFile: jest.fn(),
      };
      const _currentStep = signal(ProcessingStep.Mapping);
      const localStepStateService = {
        currentStep: _currentStep.asReadonly(),
        currentStepStatus: signal<FileJobStepStatus | null>(null).asReadonly(),
        setCurrentStep: jest.fn().mockImplementation((step: ProcessingStep) => _currentStep.set(step)),
        isStepCompleted: signal(false),
      };
      await TestBed.configureTestingModule({
        imports: [FileProcessingStepHeaderComponent],
        providers: [
          provideRouter([]),
          {
            provide: ActivatedRoute,
            useValue: {
              params: of({ fileId: 'file-123' }),
              firstChild: firstChildPath ? { snapshot: { url: [{ path: firstChildPath }] } } : null,
            },
          },
          { provide: Router, useValue: routerStub },
          { provide: FileProcessingFacade, useValue: facadeStub },
          StepStrategyRegistryService,
          FileProcessingToastService,
          FileProcessingStepLoadingService,
          { provide: FileProcessingStepStateService, useValue: localStepStateService },
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: signal(false), canEdit: signal(true) } },
          {
            provide: FileProcessingNavigationService,
            useValue: { skipGuard: jest.fn(), setSkipGuard: jest.fn(), resetSkipGuard: jest.fn() },
          },
        ],
      }).compileComponents();
      const f = TestBed.createComponent(FileProcessingStepHeaderComponent);
      f.detectChanges();
      return { component: f.componentInstance, routerStub };
    };

    it('should set currentStep to BusinessRules when refreshing on business-rules route', async () => {
      const { component } = await setupWithFirstChild(ProcessingStep.BusinessRules);

      expect(component.currentStep()).toBe(ProcessingStep.BusinessRules);
    });

    it('should set currentStep to RawDataTransformation when refreshing on raw-data route', async () => {
      const { component } = await setupWithFirstChild(ProcessingStep.RawDataTransformation);

      expect(component.currentStep()).toBe(ProcessingStep.RawDataTransformation);
    });

    it('should set currentStep to MatchingComparison when refreshing on matching-comparison route', async () => {
      const { component } = await setupWithFirstChild(ProcessingStep.MatchingComparison);

      expect(component.currentStep()).toBe(ProcessingStep.MatchingComparison);
    });

    it('should keep currentStep as Mapping when firstChild is null (fresh navigation)', async () => {
      const { component } = await setupWithFirstChild(null);

      expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    });

    it('should not call router.navigate when file loads and firstChild has an active route path', async () => {
      const { routerStub } = await setupWithFirstChild(
        ProcessingStep.BusinessRules,
        FileJobStepName.BusinessRulesConfiguration
      );

      expect(routerStub.navigate).not.toHaveBeenCalled();
    });
  });
});
