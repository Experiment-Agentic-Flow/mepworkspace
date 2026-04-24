import { Pipe, PipeTransform } from '@angular/core';
import {
  FileJob,
  FileJobStatus,
  FileJobStepStatus,
  FILE_JOB_STATUS_LABEL,
  FILE_JOB_STEP_NAME_LABEL,
} from '@hcworkspace/building-materials/file-processing/model';

@Pipe({
  name: 'fileJobStatusLabel',
  standalone: true,
})
export class FileJobStatusLabelPipe implements PipeTransform {
  transform(file: FileJob): string {
    if (file.status === FileJobStatus.InProgress) {
      return FILE_JOB_STEP_NAME_LABEL[file.activeStep];
    }

    if (file.status === FileJobStatus.Failed) {
      const failedStep = file.steps.find((step) => step.status === FileJobStepStatus.Failed);
      if (failedStep) {
        return FILE_JOB_STEP_NAME_LABEL[failedStep.name];
      }
    }

    return FILE_JOB_STATUS_LABEL[file.status];
  }
}
