import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  OnDestroy,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { interval, filter, tap, takeUntil, Subject } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStepName,
  FileJobStepStatus,
  TransformationSummary,
  ToastNotificationType,
  FileProcessingStepStrategy,
} from '@hcworkspace/building-materials/file-processing/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { ModusWcAlert, ModusWcButton, ModusWcIcon, ModusWcToast } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-raw-data-transformation-step',
  imports: [DecimalPipe, SharedUserInterfaceMepSpinnerModule, ModusWcAlert, ModusWcButton, ModusWcIcon, ModusWcToast],
  templateUrl: './raw-data-transformation-step.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./raw-data-transformation-step.component.scss'],
})
export class RawDataTransformationStepComponent implements FileProcessingStepStrategy, OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly destroyRef = inject(DestroyRef);
  readonly toastService = inject(FileProcessingToastService);
  private readonly registry = inject(StepStrategyRegistryService);
  private readonly stepLoadingService = inject(FileProcessingStepLoadingService);

  private fileId: string | null = null;
  private readonly POLLING_INTERVAL_MS = 10000;
  private stopPolling$ = new Subject<void>();
  private hasShownFailedToast = false;
  private isPollingActive = false;

  readonly fileProcessingJob = toSignal(this.fileProcessingFacade.fileProcessingJob$);
  readonly transformationSummary = signal<TransformationSummary | null>(null);
  readonly isLoading = signal(true);
  readonly hasWarning = signal(false);
  readonly totalFailedRows = computed(() => {
    const summary = this.transformationSummary();
    if (!summary) {
      return 0;
    }
    return summary.dataQualityFailed + summary.transformationFailed;
  });
  readonly FileJobStepStatus = FileJobStepStatus;

  readonly isSaving = signal(false);

  readonly isContinueDisabled = computed(() => {
    if (this.isSaving()) {
      return true;
    }
    const job = this.fileProcessingJob();
    if (!job) {
      return true;
    }
    const transformationStep = job.steps.find((step) => step.name === FileJobStepName.RawDataTransformation);
    return (
      transformationStep?.status !== FileJobStepStatus.InProgress &&
      transformationStep?.status !== FileJobStepStatus.Warning &&
      transformationStep?.status !== FileJobStepStatus.Completed
    );
  });

  readonly hasDraftSave = signal(false);

  onContinue(): void {
    if (this.fileId) {
      this.isSaving.set(true);
      this.fileProcessingFacade.confirmTransformation(this.fileId);
    }
  }

  ngOnInit(): void {
    this.stepLoadingService.markLoading();
    this.registry.register(this);
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId');
    this.setupJobStatusSubscription();
    this.setupDownloadErrorSubscriptions();

    this.fileProcessingFacade.confirmTransformationSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
      this.registry.notifySuccess();
    });

    this.fileProcessingFacade.confirmTransformationFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.isSaving.set(false);
    });
  }

  ngOnDestroy(): void {
    this.stepLoadingService.markLoaded();
    this.registry.clear();
  }

  private setupJobStatusSubscription(): void {
    this.fileProcessingFacade.fileProcessingJob$
      .pipe(
        filter((job): job is FileJob => !!job),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((job) => {
        this.updateJobStatus(job);
      });
  }

  private setupDownloadErrorSubscriptions(): void {
    this.fileProcessingFacade.downloadTransformationErrorReportFailure$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ error }) => {
        this.toastService.show({
          message: error,
          type: ToastNotificationType.Error,
        });
      });
  }

  downloadErrorReport(): void {
    this.fileProcessingFacade.downloadTransformationErrorReport(this.fileId);
  }

  private updateJobStatus(job: FileJob): void {
    const transformationStep = job.steps.find((step) => step.name === FileJobStepName.RawDataTransformation);
    const stepStatus = transformationStep?.status;

    if (job.transformationSummary) {
      this.transformationSummary.set(job.transformationSummary);
    }

    const isProcessing = stepStatus === FileJobStepStatus.Processing;

    if (isProcessing) {
      this.isLoading.set(true);
      this.stepLoadingService.markLoaded();
      if (!this.isPollingActive) {
        this.startPolling();
      }
    } else {
      this.isLoading.set(false);
      this.stepLoadingService.markLoaded();
      this.stopPolling();
      this.hasWarning.set(stepStatus === FileJobStepStatus.Warning);

      if (stepStatus === FileJobStepStatus.Failed && !this.hasShownFailedToast) {
        this.hasShownFailedToast = true;
        this.toastService.show({
          message: 'Raw Data Transformation failed.',
          type: ToastNotificationType.Error,
        });
      }
    }
  }

  private startPolling(): void {
    this.isPollingActive = true;
    interval(this.POLLING_INTERVAL_MS)
      .pipe(
        tap(() => this.fileProcessingFacade.getFile(this.fileId!)),
        takeUntil(this.stopPolling$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private stopPolling(): void {
    this.isPollingActive = false;
    this.stopPolling$.next();
  }
}
