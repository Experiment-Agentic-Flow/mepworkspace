import { Component, computed, DestroyRef, ElementRef, inject, signal, OnInit, viewChild } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FileJob,
  FileJobStepName,
  FileJobStepStatus,
  ProcessingStep,
  PROCESSING_STEP_LABELS,
  STEP_ROUTE_MAP,
  WORKFLOW_STEPS_SEQUENCE,
  WORKFLOW_STEPS_METADATA,
  FILE_JOB_STEP_STATUS_ICON,
  ComparisonProductStatus,
  MappingStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { filter, switchMap } from 'rxjs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileStatusPopupContentComponent } from '../file-status-popup-content/file-status-popup-content.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import {
  ModusWcAlert,
  ModusWcButton,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcMenuItem,
  ModusWcToast,
  ModusWcTooltip,
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-file-processing-step-header',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterOutlet,
    SharedUserInterfaceMepSpinnerModule,
    FileStatusPopupContentComponent,
    ModusWcDropdownMenu,
    ModusWcIcon,
    ModusWcTooltip,
    ModusWcButton,
    ModusWcAlert,
    ModusWcToast,
    ModusWcMenuItem,
  ],
  templateUrl: './file-processing-step-header.component.html',
  styleUrls: ['./file-processing-step-header.component.scss'],
})
export class FileProcessingStepHeaderComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  readonly registry = inject(StepStrategyRegistryService);
  readonly toastService = inject(FileProcessingToastService);
  private readonly navigationService = inject(FileProcessingNavigationService);
  readonly stepLoadingService = inject(FileProcessingStepLoadingService);

  readonly mappingStatusCounts = toSignal(this.fileProcessingFacade.mappingStatusCounts$, {
    initialValue: { mapped: 0, unmapped: 0, ignored: 0 },
  });
  readonly unmappedRequiredFields = toSignal(this.fileProcessingFacade.unmappedRequiredFields$, { initialValue: [] });
  readonly unmappedRequiredCount = computed(() => this.unmappedRequiredFields().length);
  readonly isContinueDisabled = computed(() => this.registry.currentStrategy()?.isContinueDisabled() ?? false);
  readonly isSaving = computed(() => this.registry.currentStrategy()?.isSaving() ?? false);
  private readonly primaryKeyTargetFields = toSignal(this.fileProcessingFacade.primaryKeyTargetFields$, {
    initialValue: [],
  });
  readonly isPrimaryKeyMissing = computed(() => this.primaryKeyTargetFields().length === 0);
  private readonly pendingCalculationFields = toSignal(this.fileProcessingFacade.pendingCalculationFields$, {
    initialValue: [],
  });
  readonly businessRulesPendingCount = computed(() => this.pendingCalculationFields().length);
  readonly businessRulesPendingFields = computed(() => this.pendingCalculationFields());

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
  readonly isComparisonStep = computed(() => this.currentStep() === ProcessingStep.MatchingComparison);
  readonly isBusinessRulesStep = computed(() => this.currentStep() === ProcessingStep.BusinessRules);
  readonly isPendingFieldsPopupOpen = signal(false);
  readonly comparisonSummary = toSignal(this.fileProcessingFacade.comparisonResults$);
  readonly continueButton = computed(() =>
    this.isComparisonStep()
      ? { text: 'Approve', icon: 'check_circle_outlined' }
      : { text: 'Continue', icon: 'arrow_next' }
  );
  readonly processingStepLabels = PROCESSING_STEP_LABELS;
  readonly fileJobStepStatusIcon = FILE_JOB_STEP_STATUS_ICON;
  readonly ComparisonProductStatus = ComparisonProductStatus;
  readonly MappingStepStatus = MappingStepStatus;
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

  readonly isNewFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(ComparisonProductStatus.New) ?? false
  );
  readonly isUpdatedFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(ComparisonProductStatus.Updated) ?? false
  );
  readonly isUnchangedFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(ComparisonProductStatus.Unchanged) ?? false
  );
  readonly isTotalFilterActive = computed(() => {
    const f = this.registry.currentStrategy()?.statusFilter?.();
    return (
      !!f &&
      f.has(ComparisonProductStatus.New) &&
      f.has(ComparisonProductStatus.Updated) &&
      f.has(ComparisonProductStatus.Unchanged)
    );
  });

  readonly isMappedFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(MappingStepStatus.Mapped) ?? false
  );
  readonly isUnmappedFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(MappingStepStatus.Unmapped) ?? false
  );
  readonly isIgnoredFilterActive = computed(
    () => this.registry.currentStrategy()?.statusFilter?.().has(MappingStepStatus.Ignored) ?? false
  );

  private readonly workflowSteps = WORKFLOW_STEPS_SEQUENCE;
  readonly steps = WORKFLOW_STEPS_METADATA;

  ngOnInit(): void {
    const existingPath = this.route.firstChild?.snapshot.url[0]?.path as ProcessingStep;
    if (existingPath) {
      this.currentStep.set(existingPath);
    }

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
        if (!this.route.firstChild && file.activeStep) {
          const step = STEP_ROUTE_MAP[file.activeStep];
          this.navigateToStep(step);
        }
      });

    this.registry.actionSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.handleSuccessAndNavigateNext();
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
    const strategy = this.registry.currentStrategy();

    if (
      this.currentStepStatus() === FileJobStepStatus.InProgress ||
      this.currentStepStatus() === FileJobStepStatus.Warning
    ) {
      strategy?.onContinue();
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

  showPendingFieldsPopup(): void {
    this.isPendingFieldsPopupOpen.set(true);
  }

  hidePendingFieldsPopup(): void {
    this.isPendingFieldsPopupOpen.set(false);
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
    const strategy = this.registry.currentStrategy();
    if (strategy && strategy.hasDraftSave()) {
      strategy.onSaveDraft?.();
      return;
    }
  }

  private navigateToStep(step: ProcessingStep): void {
    this.currentStep.set(step);
    this.navigationService.setSkipGuard();
    this.router.navigate([step], { relativeTo: this.route });
  }

  onStatusFilterClick(status: ComparisonProductStatus): void {
    this.registry.currentStrategy()?.onFilterToggle?.(status);
  }

  onTotalFilterClick(): void {
    this.registry.currentStrategy()?.onSelectAllFilters?.();
  }

  onMappingFilterClick(status: MappingStepStatus): void {
    this.registry.currentStrategy()?.onFilterToggle?.(status);
  }

  private refreshFile(): void {
    const fileIdParam = this.fileId()?.fileId;
    if (fileIdParam) {
      this.fileProcessingFacade.getFile(fileIdParam);
    }
  }

  private handleSuccessAndNavigateNext(): void {
    this.refreshFile();
    const currentStep = this.currentStep();
    if (currentStep) {
      const currentIndex = this.workflowSteps.indexOf(currentStep);
      this.navigateToStep(this.workflowSteps[currentIndex + 1]);
    }
  }
}
