import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Pipe({
  name: 'uploadStatusClass',
  standalone: true,
})
export class UploadStatusClassPipe implements PipeTransform {
  transform(status: string): string | null {
    switch (status) {
      case UploadStatus.Uploaded:
        return 'pending';
      case UploadStatus.Pending:
        return 'pending';
      case UploadStatus.Processing:
        return 'processing';
      case UploadStatus.Completed:
        return 'completed';
      case UploadStatus.Failed:
        return 'failed';
      case UploadStatus.Cancelled:
        return 'cancelled';
      case UploadStatus.Paused:
        return 'paused';
      default:
        return null;
    }
  }
}
