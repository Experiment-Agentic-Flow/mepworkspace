import { Component } from '@angular/core';
import { UploadFile } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-uploads',
  templateUrl: './uploads.component.html',
  styleUrls: ['./uploads.component.scss'],
  standalone: false,
})
export class UploadsComponent {
  uploadsLoading$: Observable<boolean>;
  uploads: UploadFile[] = [
    {
      id: 1,
      fileName: 'test',
      uploadedAt: new Date(),
      status: 'Pending',
      downloadUrl: 'ebrtbrtbrtr r',
    },
    {
      id: 2,
      fileName: 'test2.csv',
      uploadedAt: new Date(),
      status: 'Processing',
      downloadUrl: 'ebrtbrtbrtrr',
    },
    {
      id: 3,
      fileName: 'test3.csv',
      uploadedAt: new Date(),
      status: 'Completed',
      downloadUrl: 'ebrtbrtbrtrr',
    },
    {
      id: 4,
      fileName: 'test4.csv',
      uploadedAt: new Date(),
      status: 'Failed',
      statusDetail: 'The file is corrupted',
      downloadUrl: 'ebrtbrtbrtrr',
    },
  ];
  constructor() {}
}
