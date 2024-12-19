import { Component, computed, EventEmitter, Input, OnChanges, Output, Signal, SimpleChanges } from '@angular/core';
import {
  ImportItemsFacade,
  UploadFile,
  ImportItemsStatus,
} from '@hcworkspace/shared/estimating/item-library/data-access';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
})
export class ImportItemsComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  @Output() cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output() importClicked: EventEmitter<void> = new EventEmitter();

  selectedFile: Signal<UploadFile>;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;
  ImportStatus = ImportItemsStatus;

  private window = window;
  private readonly exportToolLink =
    'https://s3.us-east-1.amazonaws.com/mepdownloads-na.trimble.com/client-downloads/Accubid/Downloads/Accubid+Classic/TrimbleAccubidClassicDatabaseExportTool.msi';

  constructor(private importItemFacade: ImportItemsFacade) {
    this.isFileProcessing = computed(
      () => this.importItemFacade.importStatus() > ImportItemsStatus.fileUploadCompleted
    );

    this.selectedFile = this.importItemFacade.selectedFile;

    this.importStatusMessageKey = computed(() =>
      this.isFileProcessing() ? 'uploadingFile.messageProcessing' : 'uploadingFile.messageUploading'
    );

    this.errorMessageKey = computed(() =>
      this.importItemFacade.importStatus() === ImportItemsStatus.dataAlreadyExtracted
        ? 'dataAlreadyExtractedError'
        : this.isFileProcessing()
          ? 'errorProcessing'
          : 'errorUploading'
    );

    this.isImportEnabled = computed(() => this.importItemFacade.importStatus() >= ImportItemsStatus.dataStaged);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isPopupVisible'] && !this.isPopupVisible) {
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

  navigateToExportTool() {
    this.window.location.href = this.exportToolLink;
  }
}
