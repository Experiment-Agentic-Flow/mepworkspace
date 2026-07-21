import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Pipe({
  name: 'uploadStatusIcon',
  standalone: true,
})
export class UploadStatusIconPipe implements PipeTransform {
  transform(status: string): string | null {
    switch (status) {
      case UploadStatus.Uploaded:
        return '/assets/images/icons/clock-icon.svg';
      case UploadStatus.Pending:
        return '/assets/images/icons/clock-icon.svg';
      case UploadStatus.Processing:
        return '/assets/images/icons/circle-notch-icon.svg';
      case UploadStatus.Completed:
        return '/assets/images/icons/check-circle-icon.svg';
      case UploadStatus.Failed:
        return '/assets/images/icons/error-filled-icon.svg';
      case UploadStatus.Cancelled:
        return '/assets/images/icons/cancelled-icon.svg';
      case UploadStatus.Paused:
        return '/assets/images/icons/paused-icon.svg';
      default:
        return null;
    }
  }
}
