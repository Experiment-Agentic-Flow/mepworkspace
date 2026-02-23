import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadedFileInfoComponent } from '../uploaded-file-info/uploaded-file-info.component';

@Component({
  selector: 'mep-upload-file-modal',
  imports: [CommonModule, UploadedFileInfoComponent],
  templateUrl: './upload-file-modal.component.html',
  styleUrls: ['./upload-file-modal.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UploadFileModalComponent {
  selectedFile: File | null = null;

  openModal(): void {
    this.clearFileDropzone();
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.showModal();
  }

  onFileSelect(event: CustomEvent<FileList>): void {
    const files = event.detail;
    this.selectedFile = files && files.length > 0 ? files[0] : null;
  }

  closeModal(): void {
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.close();
    this.clearFileDropzone();
  }

  clearFileDropzone(): void {
    document.querySelector<HTMLModusWcFileDropzoneElement>('#file-upload-dropzone')?.reset();
    this.selectedFile = null;
  }

  onCancelUpload(): void {
    this.selectedFile = null;
  }
}
