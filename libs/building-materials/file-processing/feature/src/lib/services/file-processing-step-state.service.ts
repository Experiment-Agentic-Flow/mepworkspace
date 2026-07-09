import { computed, inject, Injectable, signal } from '@angular/core';
import {
  FileJobStepName,
  FileJobStepStatus,
  ProcessingStep,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable()
export class FileProcessingStepStateService {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

  private readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$, { initialValue: null });

  private readonly _currentStep = signal<ProcessingStep>(ProcessingStep.Mapping);
  readonly currentStep = this._currentStep.asReadonly();

  private readonly stepNameMap: Record<ProcessingStep, FileJobStepName> = {
    [ProcessingStep.Mapping]: FileJobStepName.Mapping,
    [ProcessingStep.BusinessRules]: FileJobStepName.BusinessRulesConfiguration,
    [ProcessingStep.RawDataTransformation]: FileJobStepName.RawDataTransformation,
    [ProcessingStep.MatchingComparison]: FileJobStepName.MatchingAndComparison,
  };

  readonly currentStepStatus = computed(() => {
    const job = this.fileProcessingJob();
    const currentStep = this._currentStep();
    if (!job) {
      return null;
    }

    const stepName = this.stepNameMap[currentStep];
    const step = job.steps.find((s) => s.name === stepName);
    return step?.status ?? null;
  });

  readonly isStepCompleted = computed(() => this.currentStepStatus() === FileJobStepStatus.Completed);

  setCurrentStep(step: ProcessingStep): void {
    this._currentStep.set(step);
  }
}
