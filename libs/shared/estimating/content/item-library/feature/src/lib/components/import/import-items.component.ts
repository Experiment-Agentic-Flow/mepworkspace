import {
  Component,
  computed,
  EventEmitter,
  inject,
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
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ImportOption } from '@hcworkspace/shared/content/list-management/model';
import * as Papa from 'papaparse';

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

  private readonly importItemFacade = inject(ImportItemsFacade);
  private readonly exportToolLink = inject(IMPORT_ITEMS_EXPORT_TOOL_LINK);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly translocoService = inject(TranslocoService);

  selectedFile: Signal<UploadFile>;
  invalidFileFormat = false;
  isFileProcessing: Signal<boolean>;
  isEstimatedTimeRemainingVisible: Signal<boolean>;
  estimateTimeRemainingText: Signal<string>;
  importStatusMessageKey: Signal<string>;
  errorMessageKey: Signal<string>;
  isImportEnabled: Signal<boolean>;
  ImportStatus = ImportItemsStatus;
  ImportOptions = ImportOption;
  private allowedAccubidClassicImportFileTypes = ['application/x-zip-compressed', 'application/zip'];
  private allowedCsvImportFileTypes = ['text/csv'];
  pendingFile: File;
  showColumnsMapping = false;
  invalidMappingKeys = new Set<string>();
  csvFileHeaderOptions: { label: string; value: string | null; isDefault: boolean; disabled: boolean }[] = [];
  readonly mepColumns: { key: string; required: boolean; levelFolder?: boolean }[] = [
    { key: 'topLevelFolder', required: true, levelFolder: true },
    { key: 'secondLevelFolder', required: false, levelFolder: true },
    { key: 'thirdLevelFolder', required: false, levelFolder: true },
    { key: 'catalogueNumber', required: false },
    { key: 'itemDescription', required: true },
    { key: 'takeoffType', required: true },
    { key: 'size', required: false },
    { key: 'material', required: false },
    { key: 'itemType', required: false },
    { key: 'manufacturer', required: false },
    { key: 'price', required: false },
    { key: 'discountMultiplier', required: false },
    { key: 'netPrice', required: false },
    { key: 'priceUnit', required: false },
    { key: 'labor1', required: false },
    { key: 'labor2', required: false },
    { key: 'labor3', required: false },
    { key: 'NECA 1', required: false },
    { key: 'NECA 2', required: false },
    { key: 'NECA 3', required: false },
    { key: 'laborUnit', required: false },
    { key: 'priceCode', required: false },
  ];

  private static readonly necaColumnKeys = new Set(['NECA 1', 'NECA 2', 'NECA 3']);
  private static readonly naRegions = new Set(['US', 'CA']);

  readonly levelFolderColumns = this.mepColumns.filter((c) => c.levelFolder);
  readonly regularColumns = computed(() => {
    const isNA = ImportItemsComponent.naRegions.has(this.applicationSettingsApi.region());
    return this.mepColumns.filter((c) => !c.levelFolder && (isNA || !ImportItemsComponent.necaColumnKeys.has(c.key)));
  });

  columnMappings: Record<string, string> = {};

  constructor() {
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
      this.showColumnsMapping = false;
    }
  }

  async onFileUploadValueChanged(event) {
    if (event.value.length === 0) return;

    this.validateFileFormat(event.value[0]);
    if (this.invalidFileFormat) return;

    if (this.importOptionSelected() === ImportOption.csvImport) {
      await this.initializeColumnsMapping(event.value[0]);
      return;
    }

    this.importItemFacade.startImport(event.value[0]);
  }

  private validateFileFormat(file: File) {
    const allowedFileTypes =
      this.importOptionSelected() === ImportOption.accubidClassicImport
        ? this.allowedAccubidClassicImportFileTypes
        : this.allowedCsvImportFileTypes;
    this.invalidFileFormat = !allowedFileTypes.some((allowedType) => allowedType === file.type);
  }

  private async initializeColumnsMapping(file: File) {
    const csvFileHeaders = await this.extractCsvFileHeaders(file);
    this.pendingFile = file;
    this.csvFileHeaderOptions = [
      {
        label: this.translocoService.translate(`${featureScopeName}.importItems.columnsMapping.doNotImportOption`),
        value: null,
        isDefault: true,
        disabled: false,
      },
      ...csvFileHeaders.map((h) => ({ label: h, value: h, isDefault: false, disabled: false })),
    ];
    this.showColumnsMapping = true;
    this.columnMappings = {};
    this.invalidMappingKeys = new Set<string>();
  }

  onMappingChanged(column: { key: string; required: boolean }, event: { value: string }) {
    if (event.value) {
      this.columnMappings[column.key] = event.value;
      this.invalidMappingKeys.delete(column.key);
    } else {
      delete this.columnMappings[column.key];
      if (column.required) {
        this.invalidMappingKeys.add(column.key);
      }
    }
    this.updateDisabledColumns();
  }

  private updateDisabledColumns() {
    const usedValues = new Set(Object.values(this.columnMappings));
    this.csvFileHeaderOptions = this.csvFileHeaderOptions.map((option) => ({
      ...option,
      disabled: option.value != null && usedValues.has(option.value),
    }));
  }

  onColumnsMappingConfirmed() {
    this.invalidMappingKeys = new Set(
      this.mepColumns.filter((c) => c.required && !this.columnMappings[c.key]).map((c) => c.key)
    );
    if (this.invalidMappingKeys.size > 0) {
      return;
    }
    this.showColumnsMapping = false;
    this.importItemFacade.startImport(this.pendingFile, this.columnMappings);
  }

  searchColumns = (term: string, item: { label: string; value: string | null; isDefault: boolean }) => {
    if (item.isDefault) return true;
    return item.label.toLowerCase().includes(term.toLowerCase());
  };

  onCancelClicked() {
    this.invalidFileFormat = false;
    this.showColumnsMapping = false;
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

  private async extractCsvFileHeaders(file: File): Promise<string[]> {
    try {
      const text = await file.text();
      const results = Papa.parse(text, { header: true, preview: 1 });
      return results.meta.fields;
    } catch (error) {
      return [];
    }
  }
}
