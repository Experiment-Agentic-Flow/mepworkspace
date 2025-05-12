import { Component, Input } from '@angular/core';
import { UploadFile, UploadStatus } from '@hcworkspace/quick-adds-assistant/uploads/model';

@Component({
  selector: 'mep-uploads-grid',
  templateUrl: './uploads-grid.component.html',
  styleUrl: './uploads-grid.component.scss',
  standalone: false,
})
export class UploadsGridComponent {
  @Input() uploads: UploadFile[];
  completedStatus = UploadStatus.Completed;

  //TODO will be implemented on scope of API integration
  // download() {}
}
