import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  OnInit,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FileJob,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
  ProcessingStep,
  PROCESSING_STEP_LABELS,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FILE_JOB_STEP_STATUS_ICON,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { filter, switchMap } from 'rxjs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileStatusPopupContentComponent } from '../file-status-popup-content/file-status-popup-content.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';

@Component({
  selector: 'mep-file-processing-step-header',
  imports: [DatePipe, RouterOutlet, SharedUserInterfaceMepSpinnerModule, FileStatusPopupContentComponent],
  templateUrl: './file-processing-step-header.component.html',
  styleUrls: ['./file-processing-step-header.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingStepHeaderComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  readonly toastService = inject(FileProcessingToastService);
  private readonly navigationService = inject(FileProcessingNavigationService);

  readonly mappingStatusCounts = toSignal(this.fileProcessingFacade.mappingStatusCounts$, {
    initialValue: { mapped: 0, unmapped: 0, ignored: 0 },
  });
  readonly unmappedRequiredFields = toSignal(this.fileProcessingFacade.unmappedRequiredFields$, { initialValue: [] });
  readonly unmappedRequiredCount = computed(() => this.unmappedRequiredFields().length);
  readonly isSaving = signal(false);
  readonly isContinueDisabled = computed(() => {
    const currentStep = this.currentStep();
    const file = this.file();
    if (this.isSaving()) {
      return true;
    }

    if (file?.status === FileJobStatus.Completed && currentStep === ProcessingStep.MatchingComparison) {
      return true;
    }

    if (currentStep === ProcessingStep.Mapping) {
      return this.mappingStatusCounts().unmapped > 0 || this.unmappedRequiredCount() > 0;
    }

    if (currentStep === ProcessingStep.RawDataTransformation && file) {
      const transformationStep = file.steps.find((step) => step.name === FileJobStepName.RawDataTransformation);
      return (
        transformationStep?.status !== FileJobStepStatus.InProgress &&
        transformationStep?.status !== FileJobStepStatus.Warning &&
        transformationStep?.status !== FileJobStepStatus.Completed
      );
    }

    return false;
  });

  readonly fileId = toSignal(this.route.params);
  readonly file = signal<FileJob | null>(null);
  readonly isFileLoading = signal(false);
  readonly currentStep = signal<ProcessingStep>(ProcessingStep.Mapping);
  readonly isRequiredFieldsPopupOpen = signal(false);
  readonly hasMappingChanged = toSignal(this.fileProcessingFacade.hasMappingChanged$, { initialValue: false });
  private readonly discardDropdown = viewChild<ElementRef>('discardDropdown');
  private readonly approveDropdown = viewChild<ElementRef>('approveDropdown');
  readonly showBackButton = computed(() => this.currentStep() !== ProcessingStep.Mapping);
  readonly showStatusButtons = computed(() => this.currentStep() === ProcessingStep.Mapping);
  readonly showComparisonSummary = computed(() => this.currentStep() === ProcessingStep.MatchingComparison);
  readonly comparisonSummary = toSignal(this.fileProcessingFacade.comparisonResults$);
  readonly continueButtonText = computed(() =>
    this.currentStep() === ProcessingStep.MatchingComparison ? 'Approve' : 'Continue'
  );
  readonly continueButtonIcon = computed(() =>
    this.currentStep() === ProcessingStep.MatchingComparison ? 'check_circle_outlined' : 'arrow_next'
  );
  readonly isApproveButton = computed(() => this.currentStep() === ProcessingStep.MatchingComparison);
  readonly processingStepLabels = PROCESSING_STEP_LABELS;
  readonly fileJobStepStatusIcon = FILE_JOB_STEP_STATUS_ICON;
  readonly currentStepStatus = computed(() => {
    const file = this.file();
    const currentStep = this.currentStep();
    if (!file) {
      return null;
    }

    const stepNameMap: Record<ProcessingStep, FileJobStepName> = {
      [ProcessingStep.Mapping]: FileJobStepName.Mapping,
      [ProcessingStep.BusinessRules]: FileJobStepName.BusinessRulesConfiguration,
      [ProcessingStep.RawDataTransformation]: FileJobStepName.RawDataTransformation,
      [ProcessingStep.MatchingComparison]: FileJobStepName.MatchingAndComparison,
    };

    const stepName = stepNameMap[currentStep];
    const step = file.steps.find((s) => s.name === stepName);
    return step?.status;
  });
  readonly currentStepStatusClass = computed(() => {
    const status = this.currentStepStatus();
    return status ? status.toLowerCase() : '';
  });
  readonly isSaveDisabled = computed(
    () =>
      this.currentStepStatus() === FileJobStepStatus.Completed ||
      this.currentStep() === ProcessingStep.MatchingComparison ||
      this.currentStep() === ProcessingStep.BusinessRules ||
      (this.currentStep() === ProcessingStep.Mapping && !this.hasMappingChanged())
  );
  readonly showSaveDraft = computed(() => {
    const step = this.currentStep();
    // TODO: also hide during Ingestion step when it's ready
    return step !== ProcessingStep.RawDataTransformation;
  });

  private readonly workflowSteps = WORKFLOW_STEPS_SEQUENCE;
  readonly steps = WORKFLOW_STEPS_METADATA;

  ngOnInit(): void {
    this.route.params
      .pipe(
        switchMap(({ fileId }) => {
          this.isFileLoading.set(true);
          this.file.set(null);
          this.fileProcessingFacade.getFile(fileId);

          return this.fileProcessingFacade.fileProcessingJob$.pipe(filter((file): file is FileJob => file !== null));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((file) => {
        this.isFileLoading.set(false);
        this.file.set(file);
        if (file.activeStep) {
          const step = STEP_ROUTE_MAP[file.activeStep];
          this.navigateToStep(step);
        }
      });

    this.fileProcessingFacade.saveFileMappingSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.navigationService.setSkipGuard();
      this.router.navigate(['/file-processing/dashboard']);
      this.showToast(`Job ${this.file()?.fileName ?? 'file'} was saved.`, ToastNotificationType.Success);
    });

    this.fileProcessingFacade.saveFileMappingFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.showToast(error, ToastNotificationType.Error);
      });

    this.fileProcessingFacade.confirmSaveFileMappingSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.handleSuccessAndNavigateNext();
    });

    this.fileProcessingFacade.confirmSaveFileMappingFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.showToast(error, ToastNotificationType.Error);
      });

    this.fileProcessingFacade.confirmCalculationsSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.handleSuccessAndNavigateNext();
    });

    this.fileProcessingFacade.confirmCalculationsFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
    });

    this.fileProcessingFacade.confirmTransformationSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.handleSuccessAndNavigateNext();
    });

    this.fileProcessingFacade.confirmTransformationFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
    });

    this.fileProcessingFacade.confirmComparisonSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.fileProcessingFacade.dispatchComparisonApproved();
      this.router.navigate(['/file-processing/dashboard']);
    });

    this.fileProcessingFacade.confirmComparisonFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.showToast('Something went wrong.', ToastNotificationType.Error);
    });
  }

  selectStep(step: ProcessingStep): void {
    this.navigateToStep(step);
  }

  onBack(): void {
    const currentIndex = this.workflowSteps.indexOf(this.currentStep());
    if (currentIndex <= 0) {
      return;
    }

    this.navigateToStep(this.workflowSteps[currentIndex - 1]);
  }

  onContinue(): void {
    const currentIndex = this.workflowSteps.indexOf(this.currentStep());

    const fileIdParam = this.fileId()?.fileId;

    if (
      this.currentStepStatus() === FileJobStepStatus.InProgress ||
      this.currentStepStatus() === FileJobStepStatus.Warning
    ) {
      switch (this.currentStep()) {
        case ProcessingStep.Mapping:
          this.isSaving.set(true);
          this.fileProcessingFacade.saveAndConfirmFileMapping();
          break;
        case ProcessingStep.BusinessRules: {
          if (fileIdParam) {
            this.isSaving.set(true);
            this.fileProcessingFacade.confirmCalculations(fileIdParam);
          }
          break;
        }
        case ProcessingStep.RawDataTransformation: {
          if (fileIdParam) {
            this.isSaving.set(true);
            this.fileProcessingFacade.confirmTransformation(fileIdParam);
          }
          break;
        }
        case ProcessingStep.MatchingComparison: {
          if (fileIdParam) {
            this.isSaving.set(true);
            this.fileProcessingFacade.confirmComparison(fileIdParam);
          }
          break;
        }
      }
    } else {
      this.navigateToStep(this.workflowSteps[currentIndex + 1]);
    }
  }

  showRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(true);
  }

  hideRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(false);
  }

  onKeepEditing(): void {
    this.closeDiscardDropdown();
  }

  onDiscard(): void {
    this.closeDiscardDropdown();
    this.navigationService.setSkipGuard();
    this.router.navigate(['/file-processing/dashboard']);
  }

  onCancelApproval(): void {
    this.closeApproveDropdown();
  }

  onConfirmApproval(): void {
    this.closeApproveDropdown();
    this.onContinue();
  }

  private closeDiscardDropdown(): void {
    const element = this.discardDropdown()?.nativeElement;
    if (element) {
      element.menuVisible = false;
    }
  }

  private closeApproveDropdown(): void {
    const element = this.approveDropdown()?.nativeElement;
    if (element) {
      element.menuVisible = false;
    }
  }

  onSaveDraft(): void {
    if (this.isSaveDisabled()) {
      return;
    }
    if (this.currentStep() === ProcessingStep.Mapping) {
      this.saveMapping();
    }
  }

  private navigateToStep(step: ProcessingStep): void {
    this.currentStep.set(step);
    this.navigationService.setSkipGuard();
    this.router.navigate([step], { relativeTo: this.route });
  }

  private saveMapping(): void {
    this.fileProcessingFacade.saveFileMapping();
  }

  private refreshFile(): void {
    const fileIdParam = this.fileId()?.fileId;
    this.fileProcessingFacade.getFile(fileIdParam);
  }

  private handleSuccessAndNavigateNext(): void {
    this.isSaving.set(false);
    this.refreshFile();
    const currentStep = this.currentStep();
    if (currentStep) {
      const currentIndex = this.workflowSteps.indexOf(currentStep);
      this.navigateToStep(this.workflowSteps[currentIndex + 1]);
    }
  }

  private showToast(message: string, toastType: ToastNotificationType): void {
    this.toastService.show({ message, type: toastType });
  }
}
