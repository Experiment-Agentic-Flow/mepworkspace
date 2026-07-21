import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus } from '@hcworkspace/materials-gpt/feedme/model';

@Pipe({
  name: 'uploadStatusClass',
  standalone: true,
})
export class UploadStatusClassPipe implements PipeTransform {
  transform(status: string): string | null {
    switch (status) {
      case UploadStatus.Uploaded:
        return 'uploaded';
      case UploadStatus.Processing:
        return 'processing';
      case UploadStatus.Completed:
        return 'completed';
      case UploadStatus.Failed:
        return 'failed';
      default:
        return null;
    }
  }
}
