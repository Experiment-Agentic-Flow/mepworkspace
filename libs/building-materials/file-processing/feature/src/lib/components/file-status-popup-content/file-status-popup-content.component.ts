import { Component, input } from '@angular/core';
import {
  FileJob,
  FileJobStep,
  FileJobStepStatus,
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_ICON,
  FILE_JOB_STEP_STATUS_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';
import { ModusWcIcon, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-file-status-popup-content',
  imports: [ModusWcIcon, ModusWcTooltip],
  templateUrl: './file-status-popup-content.component.html',
  styleUrls: ['./file-status-popup-content.component.scss'],
})
export class FileStatusPopupContentComponent {
  readonly file = input.required<FileJob>();

  readonly FileJobStepStatus = FileJobStepStatus;
  readonly fileJobStepNameLabel = FILE_JOB_STEP_NAME_LABEL;
  readonly fileJobStepStatusIcon = FILE_JOB_STEP_STATUS_ICON;

  private readonly fileJobStepStatusLabel = FILE_JOB_STEP_STATUS_LABEL;

  getStepTooltip(step: FileJobStep): string {
    const base = `${this.fileJobStepNameLabel[step.name]} ${this.fileJobStepStatusLabel[step.status]}`;
    return step.statusDetail ? `${base}. ${step.statusDetail}` : base;
  }
}
