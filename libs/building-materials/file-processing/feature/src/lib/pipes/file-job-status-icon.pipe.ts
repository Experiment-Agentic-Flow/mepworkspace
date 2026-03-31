import { Pipe, PipeTransform } from '@angular/core';
import {
  FILE_JOB_STATUS_ICON,
  FILE_JOB_STEP_STATUS_ICON,
  FileJob,
  FileJobStatus,
} from '@hcworkspace/building-materials/file-processing/model';

@Pipe({
  name: 'fileJobStatusIcon',
  standalone: true,
})
export class FileJobStatusIconPipe implements PipeTransform {
  transform(file: FileJob | null | undefined): string {
    if (!file) {
      return '';
    }

    if (file.status !== FileJobStatus.InProgress || !file.activeStep) {
      return FILE_JOB_STATUS_ICON[file.status];
    }

    const activeStepStatus = file.steps.find((step) => step.name === file.activeStep)?.status;
    return activeStepStatus ? FILE_JOB_STEP_STATUS_ICON[activeStepStatus] : FILE_JOB_STATUS_ICON[file.status];
  }
}
