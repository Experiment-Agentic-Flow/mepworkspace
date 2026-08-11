import {
  Component,
  computed,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  input,
  OnChanges,
  Output,
  Signal,
  SimpleChanges,
  viewChild,
  viewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ImportItemsFacade,
  UploadFile,
  ImportItemsStatus,
} from '@hcworkspace/shared/estimating/content/item-library/data-access';
import {
  IMPORT_ITEMS_CSV_GUIDE_LINK,
  IMPORT_ITEMS_EXPORT_TOOL_LINK,
} from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';
import { ImportOption } from '@hcworkspace/shared/content/list-management/model';
import * as Papa from 'papaparse';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-import-items',
  templateUrl: './import-items.component.html',
  styleUrls: ['./import-items.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ImportItemsComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  importOptionSelected = input.required<ImportOption>();
  @Output() cancelClicked: EventEmitter<void> = new EventEmitter();
  @Output() importClicked: EventEmitter<void> = new EventEmitter();

  private readonly mappingSelects = viewChildren(NgSelectComponent);
  private readonly mappingRowsContainer = viewChild<ElementRef<HTMLDivElement>>('mappingRowsContainer');
  private readonly importItemFacade = inject(ImportItemsFacade);
  private readonly exportToolLink = inject(IMPORT_ITEMS_EXPORT_TOOL_LINK);
  private readonly csvGuideLink = inject(IMPORT_ITEMS_CSV_GUIDE_LINK);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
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
  readonly mepColumns: { key: string; required: boolean; levelFolder?: boolean; hasHelperText?: boolean }[] = [
    { key: 'topLevelFolder', required: true, levelFolder: true, hasHelperText: true },
    { key: 'secondLevelFolder', required: false, levelFolder: true, hasHelperText: true },
    { key: 'thirdLevelFolder', required: false, levelFolder: true, hasHelperText: true },
    { key: 'catalogNumber', required: false },
    { key: 'description', required: true },
    { key: 'measureType', required: true, hasHelperText: true },
    { key: 'size', required: false },
    { key: 'material', required: false },
    { key: 'itemType', required: false },
    { key: 'manufacturer', required: false },
    { key: 'unitPrice', required: false, hasHelperText: true },
    { key: 'discountMultiplier', required: false, hasHelperText: true },
    { key: 'netPrice', required: false, hasHelperText: true },
    { key: 'priceQuantity', required: false, hasHelperText: true },
    { key: 'laborHours', required: false, hasHelperText: true },
    { key: 'labor2Hours', required: false, hasHelperText: true },
    { key: 'labor3Hours', required: false, hasHelperText: true },
    { key: 'necaNormal', required: false },
    { key: 'necaDifficult', required: false },
    { key: 'necaVeryDifficult', required: false },
    { key: 'laborQuantity', required: false, hasHelperText: true },
    { key: 'priceCode', required: false, hasHelperText: true },
  ];

  private static readonly necaColumnKeys = new Set(['necaNormal', 'necaDifficult', 'necaVeryDifficult']);

  readonly levelFolderColumns = this.mepColumns.filter((c) => c.levelFolder);
  readonly regularColumns = computed(() => {
    const isNA = this.featureFlagsApi.isNALicense();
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
    // depending on the region, price code will be stored under tsi field for UK and under upc field for NA
    if (this.columnMappings['priceCode']) {
      if (this.featureFlagsApi.isUkLicense()) {
        this.columnMappings['tsi'] = this.columnMappings['priceCode'];
      } else {
        this.columnMappings['upc'] = this.columnMappings['priceCode'];
      }
      delete this.columnMappings['priceCode'];
    }
    this.importItemFacade.startImport(this.pendingFile, this.columnMappings);
  }

  searchColumns = (term: string, item: { label: string; value: string | null; isDefault: boolean }) => {
    if (item.isDefault) return true;
    return item.label.toLowerCase().includes(term.toLowerCase());
  };

  onMappingRowsScrolled(): void {
    requestAnimationFrame(() => {
      const container = this.mappingRowsContainer()?.nativeElement;
      if (!container) return;

      const { top: containerTop, bottom: containerBottom } = container.getBoundingClientRect();

      this.mappingSelects()
        .filter((select) => select.isOpen())
        .forEach((select) => {
          const { top, bottom } = select.element.getBoundingClientRect();
          const isVisible = bottom > containerTop && top < containerBottom;
          isVisible ? select.dropdownPanel()?.adjustPosition() : select.close();
        });
    });
  }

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

  onCsvGuideDownloadClicked() {
    window.open(this.csvGuideLink, '_blank');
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
