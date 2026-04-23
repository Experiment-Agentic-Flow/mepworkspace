import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { interval, filter, switchMap, Subscription } from 'rxjs';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStepName,
  FileJobStepStatus,
  TransformationSummary,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

@Component({
  selector: 'mep-raw-data-transformation-step',
  imports: [SharedUserInterfaceMepSpinnerModule],
  templateUrl: './raw-data-transformation-step.component.html',
  styleUrls: ['./raw-data-transformation-step.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class RawDataTransformationStepComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly destroyRef = inject(DestroyRef);
  readonly toastService = inject(FileProcessingToastService);

  private fileId = '';
  private readonly POLLING_INTERVAL_MS = 10000;
  private pollingSubscription?: Subscription;
  private hasShownFailedToast = false;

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

  ngOnInit(): void {
    this.fileId = this.route.parent?.snapshot.paramMap.get('fileId');
    this.setupJobStatusSubscription();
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

  private updateJobStatus(job: FileJob): void {
    const transformationStep = job.steps.find((step) => step.name === FileJobStepName.RawDataTransformation);
    const stepStatus = transformationStep?.status;

    if (job.transformationSummary) {
      this.transformationSummary.set(job.transformationSummary);
    }

    const isProcessing = stepStatus === FileJobStepStatus.Processing || stepStatus === FileJobStepStatus.InProgress;

    if (isProcessing) {
      this.isLoading.set(true);
      if (!this.pollingSubscription || this.pollingSubscription.closed) {
        this.startPolling();
      }
    } else {
      this.isLoading.set(false);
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
    this.pollingSubscription = interval(this.POLLING_INTERVAL_MS)
      .pipe(
        switchMap(() => {
          this.fileProcessingFacade.getFile(this.fileId);
          return [];
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();
  }

  private stopPolling(): void {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = undefined;
    }
  }
}
