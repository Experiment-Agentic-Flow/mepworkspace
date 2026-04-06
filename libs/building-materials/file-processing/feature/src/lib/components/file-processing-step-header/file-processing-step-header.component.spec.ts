import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import {
  ProcessingStep,
  PROCESSING_STEP_LABELS,
  FileJobStepName,
  FileJob,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
} from '@hcworkspace/building-materials/file-processing/model';
import { FilesService } from '@hcworkspace/building-materials/file-processing/data-access';
import { FileProcessingStepHeaderComponent } from './file-processing-step-header.component';

describe('FileProcessingStepHeaderComponent', () => {
  let component: FileProcessingStepHeaderComponent;
  let fixture: ComponentFixture<FileProcessingStepHeaderComponent>;
  let filesService: jest.Mocked<FilesService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const filesServiceStub = {
      getFile: jest.fn().mockReturnValue(of({ activeStep: FileJobStepName.Mapping } as FileJob)),
    };
    const routerStub = { navigate: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [FileProcessingStepHeaderComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ fileId: 'file-123' }),
          },
        },
        { provide: FilesService, useValue: filesServiceStub },
        { provide: Router, useValue: routerStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    filesService = TestBed.inject(FilesService) as jest.Mocked<FilesService>;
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
    expect(filesService.getFile).toHaveBeenCalledWith('file-123');
  });

  it('should navigate to the mapped step on load', () => {
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should set activeStep to the resolved step', () => {
    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.Mapping]);
  });

  it('should fallback to ProcessingStep.Mapping when file.activeStep is missing', () => {
    filesService.getFile.mockReturnValue(of({ activeStep: null } as FileJob));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.Mapping]);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should navigate to dashboard on API error', () => {
    filesService.getFile.mockReturnValue(throwError(() => new Error('Not found')));
    router.navigate.mockClear();

    fixture = TestBed.createComponent(FileProcessingStepHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
  });

  it('should navigate to dashboard on cancel', () => {
    router.navigate.mockClear();

    component.onCancel();

    expect(router.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
  });

  it('should update activeStep when selectStep is called', () => {
    router.navigate.mockClear();

    component.selectStep(ProcessingStep.BusinessRules);

    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.BusinessRules]);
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

  it('should navigate back to mapping when onBack is clicked on business rules step', () => {
    component.selectStep(ProcessingStep.BusinessRules);
    router.navigate.mockClear();

    component.onBack();

    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.Mapping]);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.Mapping],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should not navigate when onBack is clicked on mapping step', () => {
    router.navigate.mockClear();

    component.onBack();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.Mapping]);
  });

  it('should navigate to raw data transformation when onContinue is clicked on business rules step', () => {
    component.selectStep(ProcessingStep.BusinessRules);
    router.navigate.mockClear();

    component.onContinue();

    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.RawDataTransformation]);
    expect(router.navigate).toHaveBeenCalledWith(
      [ProcessingStep.RawDataTransformation],
      expect.objectContaining({ relativeTo: expect.anything() })
    );
  });

  it('should not navigate when onContinue is clicked on the last step (MatchingComparison)', () => {
    component.selectStep(ProcessingStep.MatchingComparison);
    router.navigate.mockClear();

    component.onContinue();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.activeStep()).toBe(PROCESSING_STEP_LABELS[ProcessingStep.MatchingComparison]);
  });

  it('should not navigate when currentIndex is at the boundary (last step)', () => {
    const lastStepIndex = WORKFLOW_STEPS_SEQUENCE.length - 1;
    component.selectStep(WORKFLOW_STEPS_SEQUENCE[lastStepIndex]);
    router.navigate.mockClear();

    component.onContinue();

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should return early when currentIndex is negative (step not found in workflow)', () => {
    // Force currentStep to an invalid state (should not happen in practice, but testing defensive code)
    component.currentStep.set('invalid-step' as ProcessingStep);
    router.navigate.mockClear();

    component.onContinue();

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should toggle required fields popup visibility through methods', () => {
    expect(component.isRequiredFieldsPopupOpen()).toBe(false);

    component.showRequiredFieldsPopup();
    expect(component.isRequiredFieldsPopupOpen()).toBe(true);

    component.hideRequiredFieldsPopup();
    expect(component.isRequiredFieldsPopupOpen()).toBe(false);
  });

  it('should show and hide popup on wrapper mouseenter and mouseleave', () => {
    const host = fixture.nativeElement as HTMLElement;
    const requiredFieldsWrapper = host.querySelector('.required-fields-wrapper') as HTMLDivElement;

    expect(requiredFieldsWrapper).toBeTruthy();
    expect(host.querySelector('.popup-content')).toBeNull();

    requiredFieldsWrapper.dispatchEvent(new Event('mouseenter'));
    fixture.detectChanges();

    expect(component.isRequiredFieldsPopupOpen()).toBe(true);
    expect(host.querySelector('.popup-content')).toBeTruthy();

    requiredFieldsWrapper.dispatchEvent(new Event('mouseleave'));
    fixture.detectChanges();

    expect(component.isRequiredFieldsPopupOpen()).toBe(false);
    expect(host.querySelector('.popup-content')).toBeNull();
  });

  describe('Workflow Constants', () => {
    it('should use STEP_ROUTE_MAP to map FileJobStepName to ProcessingStep', () => {
      expect(STEP_ROUTE_MAP[FileJobStepName.Ingestion]).toBe(ProcessingStep.Mapping);
      expect(STEP_ROUTE_MAP[FileJobStepName.Mapping]).toBe(ProcessingStep.Mapping);
      expect(STEP_ROUTE_MAP[FileJobStepName.BusinessRulesConfiguration]).toBe(ProcessingStep.BusinessRules);
      expect(STEP_ROUTE_MAP[FileJobStepName.RawDataTransformation]).toBe(ProcessingStep.RawDataTransformation);
      expect(STEP_ROUTE_MAP[FileJobStepName.MatchingAndComparison]).toBe(ProcessingStep.MatchingComparison);
    });

    it('should define WORKFLOW_STEPS_SEQUENCE with correct order', () => {
      expect(WORKFLOW_STEPS_SEQUENCE).toEqual([
        ProcessingStep.Mapping,
        ProcessingStep.BusinessRules,
        ProcessingStep.RawDataTransformation,
        ProcessingStep.MatchingComparison,
      ]);
    });

    it('should use WORKFLOW_STEPS_SEQUENCE for navigation', () => {
      component.selectStep(ProcessingStep.BusinessRules);
      router.navigate.mockClear();

      component.onContinue();

      const expectedIndex = WORKFLOW_STEPS_SEQUENCE.indexOf(ProcessingStep.RawDataTransformation);
      const nextStep = WORKFLOW_STEPS_SEQUENCE[expectedIndex];
      expect(component.currentStep()).toBe(nextStep);
    });

    it('should have WORKFLOW_STEPS_METADATA with all steps', () => {
      expect(WORKFLOW_STEPS_METADATA.length).toBe(4);
      expect(WORKFLOW_STEPS_METADATA[0]).toMatchObject({
        value: ProcessingStep.Mapping,
        enabled: true,
      });
      expect(WORKFLOW_STEPS_METADATA.slice(1).every((step) => !step.enabled)).toBe(true);
    });

    it('should initialize component.steps from WORKFLOW_STEPS_METADATA', () => {
      expect(component.steps).toEqual(WORKFLOW_STEPS_METADATA);
    });

    it('should match WORKFLOW_STEPS_METADATA structure', () => {
      component.steps.forEach((step) => {
        expect(step).toHaveProperty('value');
        expect(step).toHaveProperty('label');
        expect(step).toHaveProperty('icon');
        expect(step).toHaveProperty('enabled');
      });
    });
  });
});
