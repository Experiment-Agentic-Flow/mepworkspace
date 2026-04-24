import { Pipe, PipeTransform } from '@angular/core';
import {
  FileJob,
  FileJobStatus,
  FileJobStepStatus,
} from '@hcworkspace/building-materials/file-processing/model';

@Pipe({
  name: 'fileJobStatusVariant',
  standalone: true,
})
export class FileJobStatusVariantPipe implements PipeTransform {
  transform(file: FileJob | null | undefined): 'outlined' | 'solid' {
    if (!file) {
      return 'solid';
    }

    if (file.status !== FileJobStatus.InProgress || !file.activeStep) {
      return file.status === FileJobStatus.InProgress ? 'outlined' : 'solid';
    }

    const activeStepStatus = file.steps.find((step) => step.name === file.activeStep)?.status;
    return activeStepStatus === FileJobStepStatus.InProgress ? 'outlined' : 'solid';
  }
}
