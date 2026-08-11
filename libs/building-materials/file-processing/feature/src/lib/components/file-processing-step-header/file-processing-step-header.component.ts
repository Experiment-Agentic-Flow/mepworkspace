import { Component, computed, DestroyRef, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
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
import { FileProcessingStepStateService } from '../../services/file-processing-step-state.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';
import {
  ModusWcAlert,
  ModusWcButton,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcMenuItem,
  ModusWcToast,
  ModusWcTooltip,
} from '@trimble-oss/moduswebcomponents-angular';
import { MappingStatusButtonsComponent } from '../mapping-status-buttons/mapping-status-buttons.component';
import { BusinessRulesStatusComponent } from '../business-rules-status/business-rules-status.component';
import { ComparisonStatusTagsComponent } from '../comparison-status-tags/comparison-status-tags.component';
import { DiscardConfirmationDropdownComponent } from '../discard-confirmation-dropdown/discard-confirmation-dropdown.component';
import { ApproveConfirmationDropdownComponent } from '../approve-confirmation-dropdown/approve-confirmation-dropdown.component';
import { ContinueConfirmationDropdownComponent } from '../continue-confirmation-dropdown/continue-confirmation-dropdown.component';

@Component({
  selector: 'mep-file-processing-step-header',
  imports: [
    DatePipe,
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
    MappingStatusButtonsComponent,
    BusinessRulesStatusComponent,
    ComparisonStatusTagsComponent,
    DiscardConfirmationDropdownComponent,
    ApproveConfirmationDropdownComponent,
    ContinueConfirmationDropdownComponent,
  ],
  templateUrl: './file-processing-step-header.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  private readonly stepStateService = inject(FileProcessingStepStateService);
  private readonly permissionService = inject(FileProcessingPermissionService);

  readonly isReadOnly = this.permissionService.isReadOnly;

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
  readonly currentStep = this.stepStateService.currentStep;
  readonly hasMappingChanged = toSignal(this.fileProcessingFacade.hasMappingChanged$, { initialValue: false });
  readonly hasBusinessRulesChanged = toSignal(this.fileProcessingFacade.hasBusinessRulesChanged$, {
    initialValue: false,
  });
  readonly hasUnsavedChanges = computed(() => {
    const step = this.currentStep();
    if (step === ProcessingStep.Mapping) {
      return this.hasMappingChanged();
    }
    if (step === ProcessingStep.BusinessRules) {
      return this.hasBusinessRulesChanged();
    }
    return false;
  });
  readonly showBackButton = computed(() => this.currentStep() !== ProcessingStep.Mapping);
  readonly showStatusButtons = computed(() => this.currentStep() === ProcessingStep.Mapping);
  readonly isStepCompleted = this.stepStateService.isStepCompleted;
  readonly isComparisonStep = computed(() => this.currentStep() === ProcessingStep.MatchingComparison);
  readonly isBusinessRulesStep = computed(() => this.currentStep() === ProcessingStep.BusinessRules);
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
  readonly currentStepStatus = this.stepStateService.currentStepStatus;
  readonly isSaveDisabled = computed(
    () =>
      (this.currentStepStatus() === FileJobStepStatus.Completed && this.isReadOnly()) ||
      this.currentStep() === ProcessingStep.MatchingComparison ||
      (this.currentStep() === ProcessingStep.BusinessRules && !this.hasBusinessRulesChanged()) ||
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
      this.stepStateService.setCurrentStep(existingPath);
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
        if (!this.route.firstChild && (file.activeStep || file.status === FileJobStatus.Failed)) {
          const step = this.resolveNavigationStep(file);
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

    const needsSave =
      this.currentStepStatus() === FileJobStepStatus.InProgress ||
      (this.currentStepStatus() === FileJobStepStatus.Warning && !this.isReadOnly()) ||
      (!this.isReadOnly() && this.hasUnsavedChanges());

    if (needsSave) {
      strategy?.onContinue();
    } else {
      this.navigateToStep(this.workflowSteps[currentIndex + 1]);
    }
  }

  onDiscard(): void {
    this.navigationService.setSkipGuard();
    this.router.navigate(['/file-processing/dashboard']);
  }

  onConfirmBack(): void {
    this.navigationService.setSkipGuard();
    this.onBack();
  }

  onConfirmApproval(): void {
    this.onContinue();
  }

  onConfirmContinue(): void {
    this.onContinue();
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

  private resolveNavigationStep(file: FileJob): ProcessingStep {
    if (file.status !== FileJobStatus.Failed) {
      return STEP_ROUTE_MAP[file.activeStep!];
    }

    const failedStepName =
      [...file.steps].reverse().find((s) => s.status === FileJobStepStatus.Failed)?.name ?? file.activeStep;

    if (!failedStepName) {
      return ProcessingStep.Mapping;
    }

    if (
      failedStepName === FileJobStepName.BusinessRulesConfiguration ||
      failedStepName === FileJobStepName.MatchingAndComparison
    ) {
      return this.findPreviousCompletedStep(file);
    }

    return STEP_ROUTE_MAP[failedStepName];
  }

  private findPreviousCompletedStep(file: FileJob): ProcessingStep {
    const lastCompleted = [...file.steps]
      .reverse()
      .find((s) => s.status === FileJobStepStatus.Completed || s.status === FileJobStepStatus.Warning);

    return lastCompleted ? STEP_ROUTE_MAP[lastCompleted.name] : ProcessingStep.Mapping;
  }

  private navigateToStep(step: ProcessingStep): void {
    this.stepStateService.setCurrentStep(step);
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
