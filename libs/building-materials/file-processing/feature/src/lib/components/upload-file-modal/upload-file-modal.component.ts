import {
  Component,
  DestroyRef,
  effect,
  inject,
  linkedSignal,
  OnInit,
  signal,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ConfirmationModalComponent } from '../confirmation-modal/confirmation-modal.component';
import { UploadedFileInfoComponent } from '../uploaded-file-info/uploaded-file-info.component';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FileMetadata,
  ToastNotificationType,
  UploadFileStatus,
} from '@hcworkspace/building-materials/file-processing/model';
import * as moment from 'moment';
import { UploadedFileMetadataComponent } from '../uploaded-file-metadata/uploaded-file-metadata.component';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import {
  ModusWcButton,
  ModusWcFileDropzone,
  ModusWcIcon,
  ModusWcInputLabel,
  ModusWcModal,
} from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-upload-file-modal',
  imports: [
    UploadedFileInfoComponent,
    UploadedFileMetadataComponent,
    ModusWcButton,
    ModusWcFileDropzone,
    ModusWcIcon,
    ModusWcInputLabel,
    ModusWcModal,
    ConfirmationModalComponent,
  ],
  templateUrl: './upload-file-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./upload-file-modal.component.scss'],
})
export class UploadFileModalComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly toastService = inject(FileProcessingToastService);

  readonly uploadedFileMetadataComponent = viewChild(UploadedFileMetadataComponent);
  private readonly confirmationModalComponent = viewChild(ConfirmationModalComponent);

  readonly uploadFileStatusList = UploadFileStatus;

  readonly uploadFileStatus = toSignal(this.fileProcessingFacade.uploadFileStatus$);
  readonly uploadFileError = toSignal(this.fileProcessingFacade.uploadFileError$);
  readonly manufacturers = toSignal(this.fileProcessingFacade.manufacturers$, { initialValue: [] });
  readonly selectedFile = signal<File | null>(null);
  readonly showMetadata = signal(false);
  fileInfoStatus = linkedSignal<UploadFileStatus | undefined | null, UploadFileStatus | undefined>({
    source: () => this.uploadFileStatus(),
    computation: (status, previous) =>
      status === UploadFileStatus.Done || status === UploadFileStatus.Failed ? status : previous?.value,
  });

  private readonly maxFileSizeBytes = 100 * 1024 * 1024;
  private readonly validFileTypes = ['xlsx'];
  private readonly toastMessages = {
    invalidFormat: 'Invalid file format. Please upload xlsx file format.',
    fileTooLarge: 'File size exceeds the 100MB limit. Please upload a smaller file.',
    saveSuccess: ' was uploaded.',
  } as const;

  constructor() {
    effect(() => {
      if (this.selectedFile()) {
        this.showMetadata.set(true);
      }
    });

    effect(() => {
      const error = this.uploadFileError();
      if (error) {
        this.showToast(error, ToastNotificationType.Error);
      }
    });
  }

  ngOnInit(): void {
    this.fileProcessingFacade.getManufacturers();
    this.fileProcessingFacade.uploadFileSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((res) => {
      this.showSuccessMessage(`${res.response.fileName ?? 'File'} ${this.toastMessages.saveSuccess}`);
      this.uploadedFileMetadataComponent()?.uploadFileMetadataForm.reset();
      this.closeModal();
    });
  }

  openModal(): void {
    this.clearFileDropzone();
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.show();
  }

  onFileSelect(event: Event): void {
    const files = (event as CustomEvent<FileList>).detail;
    const file = files?.[0] ?? null;

    if (!file) {
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !this.validFileTypes.includes(ext)) {
      this.showValidationError(this.toastMessages.invalidFormat);
      return;
    }

    if (file.size > this.maxFileSizeBytes) {
      this.showValidationError(this.toastMessages.fileTooLarge);
      return;
    }

    this.selectedFile.set(file);
    this.fileInfoStatus.set(UploadFileStatus.Done);
  }

  closeModal(): void {
    if (this.selectedFile() && this.uploadFileStatus() !== UploadFileStatus.Done) {
      this.confirmationModalComponent()?.open();
      return;
    }
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.close();
    this.showMetadata.set(false);
    this.clearFileDropzone();
  }

  onCancelUpload(): void {
    this.fileProcessingFacade.cancelUpload();
    this.selectedFile.set(null);
  }

  onFileDelete(): void {
    this.fileProcessingFacade.deleteFile();
    this.onCancelUpload();
  }

  onDiscardConfirmed(isConfirmed: boolean): void {
    if (!isConfirmed) {
      return;
    }
    this.showMetadata.set(false);
    this.onCancelUpload();
    document.querySelector<HTMLDialogElement>('#upload-file-modal')?.close();
  }

  onSave(): void {
    const form = this.uploadedFileMetadataComponent()?.uploadFileMetadataForm;
    const file = this.selectedFile();

    if (!form || !file) {
      return;
    }
    form.markAllAsTouched();
    if (form.valid) {
      const rawValue = form.getRawValue() as FileMetadata;
      const isoDate = rawValue.priceEffectiveAt
        ? moment.utc(rawValue.priceEffectiveAt, 'YYYY-MM-DD').format('YYYY-MM-DD HH:mm:ss[Z]')
        : rawValue.priceEffectiveAt;
      const metadata: FileMetadata = { ...rawValue, priceEffectiveAt: isoDate };
      this.fileProcessingFacade.uploadFile(file, metadata);
    }
  }

  private showValidationError(message: string): void {
    this.clearFileDropzone();
    this.showToast(message, ToastNotificationType.Error);
  }

  private showSuccessMessage(message: string): void {
    this.showToast(message, ToastNotificationType.Success);
  }

  private showToast(message: string, toastType: ToastNotificationType): void {
    this.toastService.show({ message, type: toastType });
  }

  private clearFileDropzone(): void {
    document.querySelector<HTMLModusWcFileDropzoneElement>('#file-upload-dropzone')?.reset();
    this.onCancelUpload();
  }
}
