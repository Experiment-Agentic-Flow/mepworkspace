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
  transform(input: FileJob | FileJobStep | null | undefined): string {
    if (!input) {
      return '';
    }

    let step: FileJobStep | undefined;

    if ('steps' in input) {
      if (input.status === FileJobStatus.InProgress && input.activeStep) {
        step = input.steps.find((s) => s.name === input.activeStep);
      } else if (input.status === FileJobStatus.Failed) {
        step = input.steps.find((s) => s.status === FileJobStepStatus.Failed);
      }
    } else {
      step = input;
    }

    if (!step) {
      return '';
    }

    const base = `${FILE_JOB_STEP_NAME_LABEL[step.name]} ${FILE_JOB_STEP_STATUS_LABEL[step.status]}`;
    return step.statusDetail ? `${base}. ${step.statusDetail}` : base;
  }
}
