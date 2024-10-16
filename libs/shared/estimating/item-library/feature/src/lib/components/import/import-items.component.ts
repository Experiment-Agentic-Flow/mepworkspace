import { Component, computed, EventEmitter, Input, OnChanges, Output, Signal, SimpleChanges } from '@angular/core';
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
export class ImportItemsComponent implements OnChanges{
  @Input() isPopupVisible: boolean;
  @Output() cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output() importClicked: EventEmitter<void> = new EventEmitter();

  selectedFile: UploadFile;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;
  ImportStatus = ImportItemsStatus;

  constructor(private importItemFacade: ImportItemsFacade) {
    this.isFileProcessing = toSignal(
      this.importItemFacade.importStatus$.pipe(
        takeUntilDestroyed(),
        map((status) => status > ImportItemsStatus.fileUploadCompleted)
      )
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
          if (status === ImportItemsStatus.dataAlreadyExtracted) {
            return 'dataAlreadyExtractedError';
          }
          return this.isFileProcessing() ? 'errorProcessing' : 'errorUploading';
        })
      )
    );

    this.isImportEnabled = toSignal(
      this.importItemFacade.importStatus$.pipe(
        takeUntilDestroyed(),
        map((status) => status >= ImportItemsStatus.dataStaged)
      )
    );
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes['isPopupVisible'] && !this.isPopupVisible ){
      this.invalidFileFormat = false;
    }
  }

  onFileUploadValueChanged(event) {
    if (event.value.length === 0) return;

    this.invalidFileFormat = event.value[0].type !== 'application/x-zip-compressed';
    if (this.invalidFileFormat) return;

    this.importItemFacade.startImport(event.value[0]);
  }

  onCancelClicked() {
    this.invalidFileFormat = false;
    this.importItemFacade.fileImportCancelled();
    this.cancelClicked.emit();
  }

  onDeleteClicked() {
    if (this.isFileProcessing()) {
      this.importItemFacade.fileImportCancelled();
    } else {
      this.importItemFacade.fileUploadCancelled();
    }
  }

  onRetryClicked() {
    this.importItemFacade.retryImport();
  }

  onImportButtonClicked() {
    this.importItemFacade.confirmImport();
    this.importClicked.emit();
  }
}
