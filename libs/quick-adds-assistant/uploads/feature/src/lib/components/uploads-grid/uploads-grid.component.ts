import { Component, Input } from '@angular/core';
import { UploadsService } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { UploadFile, UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { RowClickEvent } from 'devextreme/ui/data_grid';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  standalone: false,
})
export class UploadsGridComponent {
  @Input() uploads: UploadFile[];
  completedStatus = UploadStatus.Completed;

  constructor(private uploadsService: UploadsService) {}

  download(event: RowClickEvent): void {
    this.uploadsService.downloadFile(event.data.downloadUrl, event.data.fileName);
  }
}
