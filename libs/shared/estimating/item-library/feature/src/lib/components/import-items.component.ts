import { Component, computed, EventEmitter, Input, Output, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  ImportItemsFacade,
  UploadFile,
  ImportItemsStatus,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { map } from 'rxjs';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
})
export class ImportItemsComponent {
  @Input() isPopupVisible: boolean;
  @Output() popupClosed: EventEmitter<boolean> = new EventEmitter();

  selectedFile: UploadFile;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;

  constructor(private importItemFacade: ImportItemsFacade) {
    this.isFileProcessing = toSignal(
      this.importItemFacade.importStatus$.pipe(map((status) => status > ImportItemsStatus.fileUploadCompleted))
    );

    this.importItemFacade.selectedFile$.pipe(takeUntilDestroyed()).subscribe((file) => {
      this.selectedFile = file;
    });

    this.importStatusMessageKey = computed(() =>
      this.isFileProcessing() ? 'uploadingFile.messageProcessing' : 'uploadingFile.messageUploading'
    );

    this.errorMessageKey = toSignal(
      this.importItemFacade.importStatus$.pipe(
        map((status) => {
          if (status === ImportItemsStatus.multiUserImportFailed) {
            return 'multiUserError';
          }
          return this.isFileProcessing() ? 'errorProcessing' : 'errorUploading';
        })
      )
    );

    this.isImportEnabled = toSignal(
      this.importItemFacade.importStatus$.pipe(map((status) => status === ImportItemsStatus.awaitingConfirmation))
    );
  }

  uploadFile(event) {
    if (event.value.length === 0) return;

    this.invalidFileFormat = event.value[0].type !== 'application/x-zip-compressed';
    if (this.invalidFileFormat) return;

    this.importItemFacade.startImport(event.value[0]);
  }

  cancelImport() {
    this.invalidFileFormat = false;
    this.popupClosed.emit();
  }

  cancelFileUpload() {
    this.importItemFacade.fileUploadCancelled();
  }

  retryImport() {
    this.importItemFacade.retryImport();
  }
}
