import {
  Component,
  computed,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  Output,
  Signal,
  SimpleChanges,
} from '@angular/core';
import {
  ImportItemsFacade,
  UploadFile,
  ImportItemsStatus,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { IMPORT_ITEMS_EXPORT_TOOL_LINK } from '@hcworkspace/shared/estimating/item-library/tokens';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
  standalone: false
})
export class ImportItemsComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  @Output() cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output() importClicked: EventEmitter<void> = new EventEmitter();

  selectedFile: Signal<UploadFile>;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  isEstimatedTimeRemainingVisible: Signal<boolean>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;
  ImportStatus = ImportItemsStatus;
  private allowedFileTypes = ['application/x-zip-compressed', 'application/zip']

  constructor(
    private importItemFacade: ImportItemsFacade,
    @Inject(IMPORT_ITEMS_EXPORT_TOOL_LINK) private exportToolLink: string
  ) {
    this.isFileProcessing = computed(
      () => this.importItemFacade.importStatus() > ImportItemsStatus.fileUploadCompleted
    );

    this.isEstimatedTimeRemainingVisible = computed(
      () =>
        this.importItemFacade.selectedFile().estimatedTimeRemaining >= 0 &&
        this.importItemFacade.importStatus() < ImportItemsStatus.dataStaged &&
        this.importItemFacade.importStatus() != ImportItemsStatus.dataStagingFailed &&
        this.importItemFacade.importStatus() != ImportItemsStatus.fileExtractionFailed &&
        this.importItemFacade.importStatus() != ImportItemsStatus.dataAlreadyExtracted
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

    this.invalidFileFormat = !this.allowedFileTypes.some(allowedType => allowedType === event.value[0].type);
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

  onExportToolDownloadClicked() {
    window.open(this.exportToolLink, '_blank');
  }
}
