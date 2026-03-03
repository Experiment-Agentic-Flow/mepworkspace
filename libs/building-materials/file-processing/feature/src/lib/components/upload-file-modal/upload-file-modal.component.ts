import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal, viewChild } from '@angular/core';
import { UploadedFileInfoComponent } from '../uploaded-file-info/uploaded-file-info.component';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { toSignal } from '@angular/core/rxjs-interop';
import { UploadFileStatus } from '@hcworkspace/building-materials/file-processing/model';
import { UploadedFileMetadataComponent } from '../uploaded-file-metadata/uploaded-file-metadata.component';

@Component({
  selector: 'mep-upload-file-modal',
  imports: [UploadedFileInfoComponent, UploadedFileMetadataComponent],
  templateUrl: './upload-file-modal.component.html',
  styleUrls: ['./upload-file-modal.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class UploadFileModalComponent {
  private readonly fileProcessingFacade = inject(FileProcessingFacade);

  readonly uploadedFileMetadataComponent = viewChild(UploadedFileMetadataComponent);

  readonly selectedFile = signal<File | null>(null);
  readonly uploadFileStatus = toSignal(this.fileProcessingFacade.uploadFileStatus$);
  readonly showInvalidFileToast = signal(false);
  readonly toastErrorMessage = signal('');

  private readonly maxFileSizeBytes = 100 * 1024 * 1024;
  private readonly validFileTypes = ['xlsx'];
  private readonly errorMessages = {
    invalidFormat: 'Invalid file format. Please upload xlsx file format.',
    fileTooLarge: 'File size exceeds the 100MB limit. Please upload a smaller file.',
  } as const;
  readonly toastDismissDelay = 5000;

  openModal(): void {
    this.clearFileDropzone();
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.show();
  }

  onFileSelect(event: Event): void {
    const files = (event as CustomEvent<FileList>).detail;
    this.selectedFile.set(files?.[0] ?? null);

    if (!this.selectedFile()) return;

    const ext = this.selectedFile().name.split('.').pop()?.toLowerCase();
    if (!this.validFileTypes.includes(ext)) {
      this.showValidationError(this.errorMessages.invalidFormat);
      return;
    }

    if (this.selectedFile().size > this.maxFileSizeBytes) {
      this.showValidationError(this.errorMessages.fileTooLarge);
      return;
    }

    this.fileProcessingFacade.uploadFile(this.selectedFile());
  }

  closeModal(): void {
    if (this.selectedFile() && this.uploadFileStatus() === UploadFileStatus.Done) {
      document.querySelector<HTMLDialogElement>('#discard-upload-modal')?.showModal();
      return;
    }
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.close();
    this.clearFileDropzone();
  }

  onCancelUpload(): void {
    this.selectedFile.set(null);
  }

  onFileDelete(): void {
    this.fileProcessingFacade.deleteFile(this.selectedFile()?.name);
    this.onCancelUpload();
  }

  closeDiscardModal(): void {
    document.querySelector<HTMLDialogElement>('#discard-upload-modal')?.close();
  }

  discardChanges(): void {
    this.onCancelUpload();
    this.closeDiscardModal();
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.close();
  }

  onSave(): void {
    const form = this.uploadedFileMetadataComponent()?.uploadFileMetadataForm;

    if (!form) return;
    form.markAllAsTouched();
    if (form.valid) {
      console.log(form.value);
    }
  }

  private showValidationError(message: string): void {
    this.clearFileDropzone();
    this.toastErrorMessage.set(message);
    this.showInvalidFileToast.set(true);
    setTimeout(() => this.showInvalidFileToast.set(false), this.toastDismissDelay);
  }

  private clearFileDropzone(): void {
    document.querySelector<HTMLModusWcFileDropzoneElement>('#file-upload-dropzone')?.reset();
    this.onCancelUpload();
  }
}
