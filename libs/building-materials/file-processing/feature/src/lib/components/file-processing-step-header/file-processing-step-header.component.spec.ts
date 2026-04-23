import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import {
  ProcessingStep,
  FileJobStepName,
  FileJob,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let mockFacade: jest.Mocked<FileProcessingFacade>;
  let router: jest.Mocked<Router>;
  let fileProcessingJobSubject: BehaviorSubject<FileJob | null>;

  beforeEach(async () => {
    fileProcessingJobSubject = new BehaviorSubject<FileJob | null>({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);
    const routerStub = { navigate: jest.fn() };
    const facadeStub = {
      mappingStatusCounts$: of({ mapped: 0, unmapped: 0, ignored: 0 }),
      unmappedRequiredFields$: of([]),
      fileProcessingJob$: fileProcessingJobSubject.asObservable(),
      getFile: jest.fn(),
      confirmCalculations: jest.fn(),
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

  it('should fallback to ProcessingStep.Mapping when file.activeStep is null', () => {
    fileProcessingJobSubject.next({
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.file()).toEqual({
      activeStep: null,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    });
    expect(component.currentStep()).toBe(ProcessingStep.Mapping);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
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

  it('should navigate to dashboard on cancel', () => {
    router.navigate.mockClear();

    component.onCancel();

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

  it('should navigate to raw data transformation when onContinue is called on business rules step', () => {
    component.selectStep(ProcessingStep.BusinessRules);
    router.navigate.mockClear();

    component.onContinue();

    expect(component.currentStep()).toBe(ProcessingStep.RawDataTransformation);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.RawDataTransformation],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should not navigate when onContinue is called on the last step', () => {
    component.selectStep(ProcessingStep.MatchingComparison);
    router.navigate.mockClear();

    component.onContinue();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.currentStep()).toBe(ProcessingStep.MatchingComparison);
  });

  it('should not navigate when onContinue is called with a step not in the workflow', () => {
    component.currentStep.set('invalid-step' as ProcessingStep);
    router.navigate.mockClear();

    component.onContinue();

    expect(router.navigate).not.toHaveBeenCalled();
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

  it('should navigate to next step when fileId exists but current step status is not InProgress', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }],
    } as FileJob);
    router.navigate.mockClear();

    component.onContinue();

    expect(component.currentStep()).toBe(ProcessingStep.BusinessRules);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.BusinessRules],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should navigate to next step when fileId does not exist', () => {
    const routeStub = TestBed.inject(ActivatedRoute);
    (routeStub as any).params = of({});
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.Mapping,
      steps: [{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }],
    } as FileJob);

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
    fixture.detectChanges();
    router.navigate.mockClear();

    component.onContinue();

    expect(component.currentStep()).toBe(ProcessingStep.BusinessRules);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.BusinessRules],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should navigate to next step when current step is not found in job steps', () => {
    fileProcessingJobSubject.next({
      activeStep: FileJobStepName.BusinessRulesConfiguration,
      steps: [],
    } as FileJob);
    router.navigate.mockClear();

    component.onContinue();

    expect(component.currentStep()).toBe(ProcessingStep.RawDataTransformation);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.RawDataTransformation],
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

    it('should be true when on RawDataTransformation step and status is InProgress', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.InProgress }],
      } as FileJob);

      fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.isContinueDisabled()).toBe(true);
    });

    it('should be false when on RawDataTransformation step and status is Completed', () => {
      fileProcessingJobSubject.next({
        activeStep: FileJobStepName.RawDataTransformation,
        steps: [{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Completed }],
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
      } as FileJob);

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
});
