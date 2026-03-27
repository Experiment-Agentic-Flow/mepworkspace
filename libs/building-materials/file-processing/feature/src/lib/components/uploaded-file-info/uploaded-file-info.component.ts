import { Component, CUSTOM_ELEMENTS_SCHEMA, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';

@Component({
  selector: 'mep-uploaded-file-info',
  imports: [CommonModule],
  templateUrl: './uploaded-file-info.component.html',
  styleUrls: ['./uploaded-file-info.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UploadedFileInfoComponent {
  uploadedFile = input<File | null>();
  uploadStatus = input<UploadFileStatus | null>();
  uploadFileError = input<string | null>();
  cancelUpload = output<void>();
  fileDelete = output<void>();

  readonly uploadFileStatus = UploadFileStatus;

  onCancelUpload(): void {
    this.cancelUpload.emit();
  }

  onFileDelete(): void {
    this.fileDelete.emit();
  }
}
