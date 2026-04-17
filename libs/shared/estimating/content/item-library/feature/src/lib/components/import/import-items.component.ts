import {
  Component,
  computed,
  EventEmitter,
  Inject,
  Input,
  input,
  OnChanges,
  Output,
  Signal,
  SimpleChanges,
} from '@angular/core';
import {
  ImportItemsFacade,
  UploadFile,
  ImportItemsStatus,
} from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { IMPORT_ITEMS_EXPORT_TOOL_LINK } from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ImportOption } from '@hcworkspace/shared/content/list-management/model';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
  standalone: false,
})
export class ImportItemsComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  importOptionSelected = input.required<ImportOption>();
  @Output() cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output() importClicked: EventEmitter<void> = new EventEmitter();

  selectedFile: Signal<UploadFile>;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  isEstimatedTimeRemainingVisible: Signal<boolean>;
  estimateTimeRemainingText: Signal<string>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;
  ImportStatus = ImportItemsStatus;
  importStatusMessage: Signal<string>;
  ImportOptions = ImportOption;
  private allowedAccubidClassicImportFileTypes = ['application/x-zip-compressed', 'application/zip'];
  private allowedCsvImportFileTypes = ['text/csv'];

  constructor(
    private importItemFacade: ImportItemsFacade,
    @Inject(IMPORT_ITEMS_EXPORT_TOOL_LINK) private exportToolLink: string,
    private translocoService: TranslocoService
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

    this.estimateTimeRemainingText = computed(() => {
      return this.importItemFacade.selectedFile().estimatedTimeRemaining > 60
        ? this.translocoService.translateObject(`${featureScopeName}.importItems.estimatedTimeRemainingMinutes`, {
            estimatedTime: Math.ceil(this.importItemFacade.selectedFile().estimatedTimeRemaining / 60),
          })
        : this.importItemFacade.selectedFile().estimatedTimeRemaining > 1
          ? this.translocoService.translateObject(`${featureScopeName}.importItems.estimatedTimeRemainingSeconds`, {
              estimatedTime: this.importItemFacade.selectedFile().estimatedTimeRemaining,
            })
          : this.translocoService.translate(`${featureScopeName}.importItems.lessThanASecond`);
    });

    this.selectedFile = this.importItemFacade.selectedFile;

    this.importStatusMessageKey = computed(() => {
      if (this.isFileProcessing()) {
        switch (this.importItemFacade.importStatus()) {
          case ImportItemsStatus.dataStagingInProgress:
          case ImportItemsStatus.dataStaged:
          case ImportItemsStatus.dataStagingFailed:
            return 'uploadingFile.messagePreparingImport';
          default:
            return 'uploadingFile.messageProcessing';
        }
      }
      return 'uploadingFile.messageUploading';
    });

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

    const allowedFileTypes =
      this.importOptionSelected() === ImportOption.accubidClassicImport
        ? this.allowedAccubidClassicImportFileTypes
        : this.allowedCsvImportFileTypes;
    this.invalidFileFormat = !allowedFileTypes.some((allowedType) => allowedType === event.value[0].type);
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

  onDownloadCsvTemplateClicked() {
   //TODO: Replace with actual CSV template download link when available
  }
}
