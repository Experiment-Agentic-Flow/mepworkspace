import { Pipe, PipeTransform } from '@angular/core';
import {
  FileJob,
  FileJobStep,
  FileJobStatus,
  FileJobStepStatus,
  FILE_JOB_STEP_NAME_LABEL,
  FILE_JOB_STEP_STATUS_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

@Pipe({
  name: 'fileJobStatusTooltip',
  standalone: true,
})
export class FileJobStatusTooltipPipe implements PipeTransform {
  transform(file: FileJob): string {
    let step: FileJobStep | undefined;

    if (file.status === FileJobStatus.InProgress && file.activeStep) {
      step = file.steps.find((s) => s.name === file.activeStep);
    } else if (file.status === FileJobStatus.Failed) {
      step = file.steps.find((s) => s.status === FileJobStepStatus.Failed);
    }

    if (!step) {
      return '';
    }

    const base = `${FILE_JOB_STEP_NAME_LABEL[step.name]} ${FILE_JOB_STEP_STATUS_LABEL[step.status]}`;
    return step.statusDetail ? `${base}. ${step.statusDetail}` : base;
  }
}
