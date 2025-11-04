import { Pipe, PipeTransform } from '@angular/core';
import { UploadStatus, UploadStatusTooltips } from '@hcworkspace/materials-gpt/feedme/model';

@Pipe({
  name: 'uploadStatusTooltip',
  standalone: true,
})
export class UploadStatusTooltipPipe implements PipeTransform {
  transform(status: UploadStatus, statusDetail?: string): string {
    if (status === UploadStatus.Failed && statusDetail ) {
      return statusDetail;
    }
    if (status === UploadStatus.Processing && statusDetail) {
      const [currentStr, totalStr] = statusDetail.split('/');
      const current = Number(currentStr);
      const total = Number(totalStr);

      const percentage = Math.round((current / total) * 100);
      return `File is processing (${percentage}%): ${statusDetail} products`;
    }

    if (status === UploadStatus.Uploaded) {
      return UploadStatusTooltips[UploadStatus.Uploaded];
    }
    return UploadStatusTooltips[status];
  }
}
