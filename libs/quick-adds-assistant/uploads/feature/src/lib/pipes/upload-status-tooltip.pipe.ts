import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus, UploadStatusTooltips } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Pipe({
  name: 'uploadStatusTooltip',
  standalone: true,
})
export class UploadStatusTooltipPipe implements PipeTransform {
  transform(status: UploadStatus, statusDetail?: string): string {
    if (status === UploadStatus.Failed || status === UploadStatus.Processing) {
      return statusDetail;
    }
    return UploadStatusTooltips[status];
  }
}
