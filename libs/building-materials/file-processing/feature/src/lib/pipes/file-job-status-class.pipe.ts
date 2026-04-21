import { Pipe, PipeTransform } from '@angular/core';
import {
  FileJob,
  FileJobStatus,
} from '@hcworkspace/building-materials/file-processing/model';

@Pipe({
  name: 'fileJobStatusClass',
  standalone: true,
})
export class FileJobStatusClassPipe implements PipeTransform {
  transform(file: FileJob | null | undefined): string {
    if (!file) {
      return '';
    }

    if (file.status !== FileJobStatus.InProgress || !file.activeStep) {
      return file.status?.toLowerCase();
    }

    const activeStepStatus = file.steps.find((step) => step.name === file.activeStep)?.status;
    return activeStepStatus?.toLowerCase() || file.status?.toLowerCase();
  }
}
