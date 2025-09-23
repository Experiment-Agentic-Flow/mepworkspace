import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Pipe({
  name: 'uploadStatus',
  standalone: true,
})
export class UploadStatusPipe implements PipeTransform {
  transform(status: string): string {
    switch (status) {
      case UploadStatus.Uploaded:
        return 'Waiting to process';
      case UploadStatus.Pending:
        return 'Waiting to process';
      case UploadStatus.Completed:
        return 'Ready';
      case UploadStatus.Processing:
      case UploadStatus.Failed:
      case UploadStatus.Paused:
      case UploadStatus.Cancelled:
        return status;
      default:
        return 'Unknown status';
    }
  }
}

