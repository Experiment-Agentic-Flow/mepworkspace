import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { ModusWcIcon, ModusWcLoader, ModusWcTooltip } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-uploaded-file-info',
  imports: [CommonModule, ModusWcIcon, ModusWcLoader, ModusWcTooltip],
  templateUrl: './uploaded-file-info.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./uploaded-file-info.component.scss'],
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
