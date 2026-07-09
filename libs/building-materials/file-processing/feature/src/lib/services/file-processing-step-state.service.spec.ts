import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { FileProcessingStepStateService } from './file-processing-step-state.service';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStepName,
  FileJobStepStatus,
  ProcessingStep,
} from '@hcworkspace/building-materials/file-processing/model';

describe('FileProcessingStepStateService', () => {
  let service: FileProcessingStepStateService;
  let fileProcessingJob$: BehaviorSubject<FileJob | null>;

  const createMockFileJob = (steps: { name: FileJobStepName; status: FileJobStepStatus }[]): FileJob =>
    ({
      id: 'test-file-id',
      steps,
    }) as FileJob;

  beforeEach(() => {
    fileProcessingJob$ = new BehaviorSubject<FileJob | null>(null);

    const mockFacade = {
      fileProcessingJob$: fileProcessingJob$.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [FileProcessingStepStateService, { provide: FileProcessingFacade, useValue: mockFacade }],
    });
    service = TestBed.inject(FileProcessingStepStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('currentStep', () => {
    it('should have Mapping as the default step', () => {
      expect(service.currentStep()).toBe(ProcessingStep.Mapping);
    });

    it('should be readonly', () => {
      expect(typeof service.currentStep).toBe('function');
      expect((service.currentStep as any).set).toBeUndefined();
    });
  });

  describe('setCurrentStep()', () => {
    it('should update currentStep to BusinessRules', () => {
      service.setCurrentStep(ProcessingStep.BusinessRules);

      expect(service.currentStep()).toBe(ProcessingStep.BusinessRules);
    });

    it('should update currentStep to RawDataTransformation', () => {
      service.setCurrentStep(ProcessingStep.RawDataTransformation);

      expect(service.currentStep()).toBe(ProcessingStep.RawDataTransformation);
    });

    it('should update currentStep to MatchingComparison', () => {
      service.setCurrentStep(ProcessingStep.MatchingComparison);

      expect(service.currentStep()).toBe(ProcessingStep.MatchingComparison);
    });

    it('should update currentStep back to Mapping', () => {
      service.setCurrentStep(ProcessingStep.BusinessRules);
      service.setCurrentStep(ProcessingStep.Mapping);

      expect(service.currentStep()).toBe(ProcessingStep.Mapping);
    });
  });

  describe('currentStepStatus', () => {
    it('should return null when fileProcessingJob is null', () => {
      expect(service.currentStepStatus()).toBeNull();
    });

    it('should return null when step is not found in job', () => {
      fileProcessingJob$.next(createMockFileJob([]));

      expect(service.currentStepStatus()).toBeNull();
    });

    it('should return status for Mapping step', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.InProgress);
    });

    it('should return status for BusinessRules step', () => {
      service.setCurrentStep(ProcessingStep.BusinessRules);
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.Completed }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.Completed);
    });

    it('should return status for RawDataTransformation step', () => {
      service.setCurrentStep(ProcessingStep.RawDataTransformation);
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.RawDataTransformation, status: FileJobStepStatus.Warning }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.Warning);
    });

    it('should return status for MatchingComparison step', () => {
      service.setCurrentStep(ProcessingStep.MatchingComparison);
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.MatchingAndComparison, status: FileJobStepStatus.Failed }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.Failed);
    });

    it('should update when currentStep changes', () => {
      fileProcessingJob$.next(
        createMockFileJob([
          { name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed },
          { name: FileJobStepName.BusinessRulesConfiguration, status: FileJobStepStatus.InProgress },
        ])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.Completed);

      service.setCurrentStep(ProcessingStep.BusinessRules);

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.InProgress);
    });

    it('should update when fileProcessingJob changes', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.InProgress);

      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }])
      );

      expect(service.currentStepStatus()).toBe(FileJobStepStatus.Completed);
    });
  });

  describe('isStepCompleted', () => {
    it('should return false when currentStepStatus is null', () => {
      expect(service.isStepCompleted()).toBe(false);
    });

    it('should return false when currentStepStatus is InProgress', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }])
      );

      expect(service.isStepCompleted()).toBe(false);
    });

    it('should return false when currentStepStatus is Warning', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Warning }])
      );

      expect(service.isStepCompleted()).toBe(false);
    });

    it('should return false when currentStepStatus is Failed', () => {
      fileProcessingJob$.next(createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Failed }]));

      expect(service.isStepCompleted()).toBe(false);
    });

    it('should return true when currentStepStatus is Completed', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }])
      );

      expect(service.isStepCompleted()).toBe(true);
    });

    it('should update when step status changes to Completed', () => {
      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.InProgress }])
      );

      expect(service.isStepCompleted()).toBe(false);

      fileProcessingJob$.next(
        createMockFileJob([{ name: FileJobStepName.Mapping, status: FileJobStepStatus.Completed }])
      );

      expect(service.isStepCompleted()).toBe(true);
    });
  });
});
