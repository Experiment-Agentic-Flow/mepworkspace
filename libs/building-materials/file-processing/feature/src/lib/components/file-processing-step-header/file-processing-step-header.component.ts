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
  ProcessingStep,
  PROCESSING_STEP_LABELS,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { filter, switchMap } from 'rxjs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileStatusPopupContentComponent } from '../file-status-popup-content/file-status-popup-content.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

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

  readonly mappingStatusCounts = toSignal(this.fileProcessingFacade.mappingStatusCounts$, {
    initialValue: { mapped: 0, unmapped: 0, ignored: 0 },
  });
  readonly unmappedRequiredFields = toSignal(this.fileProcessingFacade.unmappedRequiredFields$, { initialValue: [] });
  readonly unmappedRequiredCount = computed(() => this.unmappedRequiredFields().length);
  readonly isSaving = signal(false);
  readonly isContinueDisabled = computed(
    () => this.isSaving() || this.mappingStatusCounts().unmapped > 0 || this.unmappedRequiredCount() > 0
  );

  readonly fileId = toSignal(this.route.params);
  readonly file = signal<FileJob | null>(null);
  readonly isFileLoading = signal(false);
  readonly currentStep = signal<ProcessingStep>(ProcessingStep.Mapping);
  readonly isRequiredFieldsPopupOpen = signal(false);
  readonly hasMappingChanged = toSignal(this.fileProcessingFacade.hasMappingChanged$, { initialValue: false });
  private readonly discardDropdown = viewChild<ElementRef>('discardDropdown');
  readonly showBackButton = computed(() => this.currentStep() !== ProcessingStep.Mapping);
  readonly showStatusButtons = computed(() => this.currentStep() === ProcessingStep.Mapping);
  readonly processingStepLabels = PROCESSING_STEP_LABELS;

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
        const step = file.activeStep ? STEP_ROUTE_MAP[file.activeStep] : ProcessingStep.Mapping;
        this.navigateToStep(step);
      });

    this.fileProcessingFacade.saveFileMappingSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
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
      this.isSaving.set(false);
      const currentIndex = this.workflowSteps.indexOf(this.currentStep());
      this.navigateToStep(this.workflowSteps[currentIndex + 1]);
    });

    this.fileProcessingFacade.confirmSaveFileMappingFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.isSaving.set(false);
        this.showToast(error, ToastNotificationType.Error);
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
    if (currentIndex < 0 || currentIndex >= this.workflowSteps.length - 1) {
      return;
    }

    this.isSaving.set(true);
    this.fileProcessingFacade.saveAndConfirmFileMapping();
  }

  showRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(true);
  }

  hideRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(false);
  }

  onMenuVisibilityChange(event: Event): void {
    const isVisible = (event as CustomEvent<{ isVisible: boolean }>).detail.isVisible;
    if (isVisible && !this.hasMappingChanged()) {
      this.closeDiscardDropdown();
      this.router.navigate(['/file-processing/dashboard']);
    }
  }

  onKeepEditing(): void {
    this.closeDiscardDropdown();
  }

  onDiscard(): void {
    this.closeDiscardDropdown();
    this.router.navigate(['/file-processing/dashboard']);
  }

  private closeDiscardDropdown(): void {
    const element = this.discardDropdown()?.nativeElement;
    if (element) {
      element.menuVisible = false;
    }
  }

  onSaveDraft(): void {
    if (this.currentStep() === ProcessingStep.Mapping) {
      this.saveMapping();
    }
  }

  private navigateToStep(step: ProcessingStep): void {
    this.currentStep.set(step);
    this.router.navigate([step], { relativeTo: this.route });
  }

  private saveMapping(): void {
    this.fileProcessingFacade.saveFileMapping();
  }

  private showToast(message: string, toastType: ToastNotificationType): void {
    this.toastService.show({ message, type: toastType });
  }
}
