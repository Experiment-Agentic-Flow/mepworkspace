import { Component, inject, input, output, signal, viewChild } from '@angular/core';
import {
  FileJob,
  FileJobStep,
  FileJobStepStatus,
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_ICON,
  FILE_JOB_STEP_STATUS_LABEL,
  ProcessingStep,
  STEP_ROUTE_MAP,
} from '@hcworkspace/building-materials/file-processing/model';
import { Router } from '@angular/router';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal.component';
import { ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';

@Component({
  selector: 'mep-file-status-popup-content',
  imports: [ConfirmationModalComponent, ModusWcIcon, ModusWcTooltip],
  templateUrl: './file-status-popup-content.component.html',
  styleUrls: ['./file-status-popup-content.component.scss'],
})
export class FileStatusPopupContentComponent {
  private readonly router = inject(Router);
  private readonly navigationService = inject(FileProcessingNavigationService);
  private readonly confirmationModalComponent = viewChild(ConfirmationModalComponent);

  readonly stepSelected = output<ProcessingStep>();

  readonly file = input.required<FileJob>();
  readonly hasUnsavedChanges = input<boolean>(false);

  readonly FileJobStepStatus = FileJobStepStatus;
  readonly fileJobStepNameLabel = FILE_JOB_STEP_NAME_LABEL;
  readonly fileJobStepStatusIcon = FILE_JOB_STEP_STATUS_ICON;
  private readonly fileJobStepStatusLabel = FILE_JOB_STEP_STATUS_LABEL;

  private readonly selectedStep = signal<FileJobStep | null>(null);

  onStepClick(step: FileJobStep): void {
    if (step.status === FileJobStepStatus.NotStarted) {
      return;
    }

    const processingStep = STEP_ROUTE_MAP[step.name];
    const targetUrl = `/file-processing/${this.file().fileId}/${processingStep}`;
    if (this.router.url === targetUrl) {
      return;
    }

    this.selectedStep.set(step);
    if (this.hasUnsavedChanges()) {
      this.confirmationModalComponent()?.open();
      return;
    }

    this.redirectToStep(step);
  }

  onDiscardConfirmed(isConfirmed: boolean): void {
    if (!isConfirmed) {
      return;
    }
    this.navigationService.setSkipGuard();
    this.redirectToStep(this.selectedStep()!);
  }

  getStepTooltip(step: FileJobStep): string {
    const base = `${this.fileJobStepNameLabel[step.name]} ${this.fileJobStepStatusLabel[step.status]}`;
    return step.statusDetail ? `${base}. ${step.statusDetail}` : base;
  }

  private redirectToStep(step: FileJobStep): void {
    const processingStep = STEP_ROUTE_MAP[step.name];
    this.stepSelected.emit(processingStep);
    const targetUrl = `/file-processing/${this.file().fileId}/${processingStep}`;
    if (this.router.url === targetUrl) {
      return;
    }
    this.router.navigateByUrl(targetUrl);
  }
}
