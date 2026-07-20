import { Injectable, inject } from '@angular/core';
import { FilesService } from '@hcworkspace/building-materials/file-processing/data-access';
import {
  FileJob,
  FileJobStatus,
  FileJobStepName,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import { catchError, EMPTY, interval, Subscription, switchMap } from 'rxjs';

const POLLING_INTERVAL_MS = 30_000;

@Injectable()
export class FileProcessingStatusPollingService {
  private readonly filesService = inject(FilesService);

  private readonly pollingSubscriptions = new Map<string, Subscription>();
  private readonly pollingBaselineStep = new Map<string, FileJobStepName>();
  private readonly pollingLastSignature = new Map<string, string>();
  private readonly previousComparisonStatus = new Map<
    string,
    { comparisonStatus: FileJobStepStatus | undefined; hasShownLoadingMessage: boolean }
  >();

  sync(
    files: FileJob[] | null | undefined,
    refreshDashboard: () => void,
    onComparisonCompleted?: (file: FileJob) => void
  ): void {
    const currentFiles = Array.isArray(files) ? files : [];
    const eligibleFileIds = new Set<string>();

    if (onComparisonCompleted) {
      this.checkForComparisonCompletion(currentFiles, onComparisonCompleted);
    }

    for (const file of currentFiles) {
      if (!this.isPollingCandidate(file)) {
        continue;
      }

      eligibleFileIds.add(file.fileId);

      this.ensurePolling(file, refreshDashboard);
    }

    for (const fileId of this.pollingSubscriptions.keys()) {
      if (!eligibleFileIds.has(fileId)) {
        this.stopPolling(fileId);
      }
    }
  }

  stopAll(): void {
    for (const subscription of this.pollingSubscriptions.values()) {
      subscription.unsubscribe();
    }

    this.pollingSubscriptions.clear();
    this.pollingBaselineStep.clear();
    this.pollingLastSignature.clear();
    this.previousComparisonStatus.clear();
  }

  private checkForComparisonCompletion(files: FileJob[], onComparisonCompleted: (file: FileJob) => void): void {
    for (const file of files) {
      const comparisonStep = file.steps.find((step) => step.name === FileJobStepName.MatchingAndComparison);
      const currentStatus = comparisonStep?.status;
      const previousState = this.previousComparisonStatus.get(file.fileId);

      if (!previousState) {
        this.previousComparisonStatus.set(file.fileId, {
          comparisonStatus: currentStatus,
          hasShownLoadingMessage: false,
        });
        continue;
      }

      const hasStatusChanged = previousState.comparisonStatus !== currentStatus;

      if (!hasStatusChanged) {
        continue;
      }

      if (
        currentStatus === FileJobStepStatus.Completed &&
        previousState.comparisonStatus === FileJobStepStatus.Processing
      ) {
        onComparisonCompleted(file);
      }

      this.previousComparisonStatus.set(file.fileId, {
        comparisonStatus: currentStatus,
        hasShownLoadingMessage: false,
      });
    }
  }

  private isPollingCandidate(file: FileJob): file is FileJob & { activeStep: FileJobStepName } {
    if (file.status !== FileJobStatus.InProgress || !file.activeStep) {
      return false;
    }

    return (
      this.hasAnyProcessingStep(file) ||
      (file.activeStep === FileJobStepName.Ingestion &&
        this.getStepStatus(file, file.activeStep) === FileJobStepStatus.InProgress) ||
      (file.activeStep === FileJobStepName.MatchingAndComparison &&
        this.getStepStatus(file, file.activeStep) === FileJobStepStatus.Processing)
    );
  }

  private ensurePolling(file: FileJob & { activeStep: FileJobStepName }, refreshDashboard: () => void): void {
    if (!this.pollingSubscriptions.has(file.fileId)) {
      this.startPolling(file, refreshDashboard);
      return;
    }

    if (this.pollingBaselineStep.get(file.fileId) !== file.activeStep) {
      this.stopPolling(file.fileId);
      this.startPolling(file, refreshDashboard);
    }
  }

  private startPolling(file: FileJob & { activeStep: FileJobStepName }, refreshDashboard: () => void): void {
    const baselineStep = file.activeStep;

    this.pollingBaselineStep.set(file.fileId, baselineStep);
    this.pollingLastSignature.set(file.fileId, this.createPollingSignature(file));

    const pollingSub = interval(POLLING_INTERVAL_MS)
      .pipe(switchMap(() => this.filesService.getFile(file.fileId).pipe(catchError(() => EMPTY))))
      .subscribe((updatedFile) => {
        const hasChanged = this.hasStateChanged(file.fileId, updatedFile);
        const shouldStop = this.shouldStopPolling(file.fileId, updatedFile);

        if (hasChanged || shouldStop) {
          refreshDashboard();
        }

        if (shouldStop) {
          this.stopPolling(file.fileId);
        }
      });

    this.pollingSubscriptions.set(file.fileId, pollingSub);
  }

  private shouldStopPolling(fileId: string, updatedFile: FileJob): boolean {
    if (this.isTerminalStatus(updatedFile.status)) {
      return true;
    }

    const baselineStep = this.pollingBaselineStep.get(fileId);
    if (!baselineStep) {
      return true;
    }

    if (this.hasAnyProcessingStep(updatedFile)) {
      return false;
    }

    if (updatedFile.activeStep !== baselineStep) {
      return true;
    }

    const stepStatus = this.getStepStatus(updatedFile, baselineStep);
    if (baselineStep === FileJobStepName.Ingestion && stepStatus === FileJobStepStatus.InProgress) {
      return false;
    }

    if (baselineStep === FileJobStepName.MatchingAndComparison && stepStatus === FileJobStepStatus.Completed) {
      return false;
    }

    return true;
  }

  private stopPolling(fileId: string): void {
    this.pollingSubscriptions.get(fileId)?.unsubscribe();
    this.pollingSubscriptions.delete(fileId);
    this.pollingBaselineStep.delete(fileId);
    this.pollingLastSignature.delete(fileId);
  }

  private hasStateChanged(fileId: string, file: FileJob): boolean {
    const nextSignature = this.createPollingSignature(file);
    const prevSignature = this.pollingLastSignature.get(fileId);

    if (prevSignature === nextSignature) {
      return false;
    }

    this.pollingLastSignature.set(fileId, nextSignature);
    return true;
  }

  private createPollingSignature(file: FileJob): string {
    return `${file.status}|${file.activeStep ?? ''}|${this.getActiveStepStatus(file) ?? ''}`;
  }

  private isTerminalStatus(status: FileJobStatus): boolean {
    return status === FileJobStatus.Completed || status === FileJobStatus.Failed;
  }

  private getActiveStepStatus(file: FileJob): FileJobStepStatus | undefined {
    if (!file.activeStep) {
      return undefined;
    }

    return this.getStepStatus(file, file.activeStep);
  }

  private getStepStatus(file: FileJob, stepName: FileJobStepName): FileJobStepStatus | undefined {
    return file.steps.find((step) => step.name === stepName)?.status;
  }

  private hasAnyProcessingStep(file: FileJob): boolean {
    return file.steps.some((step) => step.status === FileJobStepStatus.Processing);
  }
}
