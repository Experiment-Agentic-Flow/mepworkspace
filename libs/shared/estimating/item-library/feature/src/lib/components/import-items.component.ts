import { Component, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ImportItemsFacade, UploadFile, ImportItemsStatus } from '@hcworkspace/shared/estimating/item-library/data-access';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
})
export class ImportItemsComponent {
  @Input() isPopupVisible: boolean;
  @Output() popupClosed: EventEmitter<boolean> = new EventEmitter();

  selectedFile: UploadFile;
  importStatus: ImportItemsStatus;
  invalidFileFormat = false;

  constructor(private importItemFacade: ImportItemsFacade) {

    this.importItemFacade.selectedFile$.pipe(takeUntilDestroyed()).subscribe((file) => {
      this.selectedFile = file;
    });

    this.importItemFacade.importStatus$.pipe(takeUntilDestroyed()).subscribe((status) => {
      this.importStatus = status;
    });
  }

  uploadFile(event) {
    if (event.value.length === 0) return;

    this.invalidFileFormat = event.value[0].type !== "application/json";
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

  get FileUploadImportStatusMessageKey() {
    return this.importStatus === ImportItemsStatus.fileUploadCompleted ? 'uploadingFile.messageProcessing' : 'uploadingFile.messageUploading';
  }
}
