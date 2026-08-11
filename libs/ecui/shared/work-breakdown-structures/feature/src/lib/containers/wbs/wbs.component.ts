import {
  Component,
  OnInit,
  ViewChild,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
  AfterViewChecked,
  Injectable,
  ChangeDetectionStrategy,
} from '@angular/core';
import { WbsTypeClients, WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EditingWbsRow } from '../../editing-wbs-row';
import { WbsHierarchySettings } from '../../wbs-hierarchy-settings';
import { Observable, Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService, TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { ActivatedRoute, Router } from '@angular/router';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
import {
  BreadcrumbItem,
  SidePanelComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  ImportOptions,
  ImportPopupComponent,
  BsComponentModalComponent,
  TitleBarService,
  TitleBarMode,
  ComboTitleComponent,
  SectionHeaderComponent,
  BreadcrumbComponent,
  IconButtonComponent,
  PrimaryButtonComponent,
  EmptyStateComponent,
  SpinnerComponent,
} from '@hcworkspace/ecui/ui-common';
import {
  FieldPath,
  FieldUtils,
  FileHelper,
  FocusHelper,
  JsonPatch,
  TranslationLanguageChanged,
} from '@hcworkspace/ecui/utils-common';
import { ChangeType, DataType, FieldInfoBase } from '@hcworkspace/ecui/utils-common-model';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import {
  KeyQuantityType,
  KeyQuantityTypeDto,
  KeyQuantityTypeService,
} from '@hcworkspace/ecui/shared/keyquantitytypes/data-access';
import { UnitRepository, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { WbsItemRowComponent } from '../../components/wbs-item-row/wbs-item-row.component';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WbsHierarchy, WbsItem, WbsType } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { HttpErrorResponse } from '@angular/common/http';
import { CostLibraryService } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { NgClass } from '@angular/common';
import { WbsItemsContainerComponent } from '../../components/wbs-items-container/wbs-items-container.component';

@Component({
  selector: 'twineworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TranslocoDirective,
    ComboTitleComponent,
    SectionHeaderComponent,
    BreadcrumbComponent,
    IconButtonComponent,
    PrimaryButtonComponent,
    NgClass,
    WbsItemsContainerComponent,
    EmptyStateComponent,
    SidePanelComponent,
    WbsSettingsComponent,
    SpinnerComponent,
    BsComponentModalComponent,
    ImportPopupComponent,
    TranslocoPipe,
  ],
})
export class WbsComponent implements OnInit, OnDestroy, AfterViewChecked {
  accept = FileHelper.acceptCtsvExts; // Alias
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  wbsTypes: WbsType[];
  wbsHierarchy: WbsHierarchy;
  wbsRows: EditingWbsRow[];
  allWbsRows: EditingWbsRow[] = [];
  allDisplayedWbsRows: EditingWbsRow[] = []; // when we have filtered the view
  isSidePanel: false;
  wbsSettings = new WbsHierarchySettings();
  busy = false;
  public wbsItemsLoading = false;
  public keyQuantityTypesLoading = false;
  public unitsLoading = false;

  private unsubscribe = new Subject<void>();
  title = '';
  keyQuantityTypes: KeyQuantityType[] = [];
  units: UnitWithCode[] = [];
  showKeyQuantityTypes: boolean = true;
  showUnits: boolean = true;
  focusHelper: FocusHelper;
  addRowButtonTooltip: string;
  addLevel1RowButtonTooltip: string;
  addWbsItemRowButtonTooltip: string;
  showTitleInTitleBar = true;
  private translationLanguageChanged: TranslationLanguageChanged;

  @Output() close = new EventEmitter<WbsHierarchy>();

  @ViewChild('settingsPanel') settingsPanel: SidePanelComponent;
  @ViewChild('wbsSettingsPanel') wbsSettingsPanel: WbsSettingsComponent;

  wbsImportOptions = new ImportOptions();
  @ViewChild('wbsImportModal') wbsImportModal: BsComponentModalComponent;
  @ViewChild('wbsImportPopup') wbsImportPopup: ImportPopupComponent;

  private _wbsHierarchyId: string;
  @Input('wbsHierarchyId') set set_wbsHierarchyId(id: string) {
    this.setWbsHierarchyId(id);
  }
  get wbsHierarchyId(): string {
    return this._wbsHierarchyId;
  }
  @Input() wbsCreateCaller: string;
  @Input() breadcrumbRootName: string;
  @Input() queryWbsItemsInUse: (wbsItemIds: string[]) => Observable<boolean>;

  constructor(
    private wbsLoadSave: WbsLoadSaveService,
    private keyQuantityTypeService: KeyQuantityTypeService,
    private titleBarService: TitleBarService,
    private unitRepository: UnitRepository,
    private translation: TranslocoService,
    private costLibraryService: CostLibraryService,
    private readonly _snackbarService: SnackbarService,
    private route: ActivatedRoute,
    private router: Router,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.loadTranslations();
    this.setupTitleBarItem();
    this.focusHelper = new FocusHelper();
  }

  setWbsHierarchyId(id: string) {
    this._wbsHierarchyId = id;
    this.initWbsItems();
  }

  loadTranslations() {
    this.addWbsItemRowButtonTooltip = this.translation.translate('wbs.addWbsItemButtonToolTip');
    this.addLevel1RowButtonTooltip = this.translation.translate('wbs.addLevel1WbsItemButtonToolTip');
    this.wbsImportOptions = new ImportOptions();
    this.wbsImportOptions.title = this.translation.translate('wbs.import.importWBS');
    this.wbsImportOptions.mapToListLabel = this.translation.translate('wbs.import.columnsFromYourData');
    this.wbsImportOptions.mappedLabel = this.translation.translate('wbs.import.importFieldLabels');
    this.wbsImportOptions.availableListLabel = this.translation.translate('wbs.import.fieldLabelOptions');
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const key = this.wbsHierarchy?.wbsTypeClient === WbsTypeClients.estimate ? 'wbs.title-est' : 'wbs.title';
      const title = this.translation.translate(key);
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({ name: title, id: '' });
    }
  }

  languageChanged() {
    this.loadTranslations();
    this.setupTitleBarItem();
    if (this.wbsHierarchy) {
      this.setBreadcrumbs(this.wbsHierarchy.name);
    }
  }

  get nameCssColClass(): string {
    if (this.showUnits && this.showKeyQuantityTypes) {
      return 'col-4';
    }

    if (this.showUnits && !this.showKeyQuantityTypes) {
      return 'col-6';
    }

    if (!this.showUnits && this.showKeyQuantityTypes) {
      return 'col-5';
    }

    return 'col-7';
  }

  loadFeatureFlags() {
    this.featureFlagsApi.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
      this.featureFlagsApi.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
        if (flagLoaded && data != undefined) {
          this.showUnits = true;
          this.showKeyQuantityTypes = this.keyQuantityTypes.length > 0;
        }
      });
    });
  }

  loadKeyQuantityTypes() {
    if (this.keyQuantityTypeService) {
      this.keyQuantityTypesLoading = true;
      this.keyQuantityTypeService.getAllKeyQuantityTypes().subscribe(
        (result: KeyQuantityTypeDto[]) => {
          this.loadedKeyQuantityTypes(result);
          this.keyQuantityTypesLoading = false;
        },
        (error) => {
          console.log('getAllKeyQuantityTypes error: ' + JSON.stringify(error));
          this.keyQuantityTypesLoading = false;
        }
      );
    }
  }

  loadedKeyQuantityTypes(result: KeyQuantityTypeDto[]) {
    if (result && result.length) {
      this.keyQuantityTypes = result.filter((dto) => !dto.isDeleted).map((dto) => KeyQuantityType.fromDto(dto));
    }

    this.showKeyQuantityTypes = this.keyQuantityTypes.length > 0;
  }

  private initWbsItems() {
    if (!this.wbsHierarchyId) {
      return;
    }

    this.wbsItemsLoading = true;

    EditingWbsRow.errorId = '';
    this.busy = true;

    this.wbsLoadSave.getWbsHierarchy(this.wbsHierarchyId).subscribe((wh) => this.loadFromHierarchy(wh));
  }

  // When editing the system level WbsItems, this component is invoked from its route and therefore no @Inputs will be populated.
  // therefore we treat absense of this.queryWbsItemsInUse as requiring we use the costlibrary service check.
  // When editing from the estimate panels, we use the @Input() of queryWbsItemsInUse to pass in a similar check.
  //
  queryWbsItemsInUseCostLibrary = (wbsItemIds: string[]): Observable<boolean> => {
    return this.costLibraryService.checkWbsIsInUse(wbsItemIds);
  };

  ngOnInit() {
    if (!this.queryWbsItemsInUse) {
      this.queryWbsItemsInUse = (wbsItemIds: string[]) => {
        return this.queryWbsItemsInUseCostLibrary(wbsItemIds);
      };
    }

    this.wbsLoadSave.wbsItemsImported$.pipe(takeUntil(this.unsubscribe)).subscribe((success) => {
      if (success) {
        this.importSucceeded();
      }
    });

    this.wbsLoadSave.wbsItemsImportFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((failure) => {
      if (failure) {
        this.importFailed(failure.error);
      }
    });

    this.wbsLoadSave.wbsHierarchiesLoadFailed$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.loadFailed(error);
      }
    });

    /*
    this.unitRepository.getUnits().subscribe(units => this.units = units);
    */

    this.unitsLoading = true;
    this.unitRepository.getUnits().subscribe(
      (units) => {
        this.units = units;
        this.unitsLoading = false;
      },
      (error) => {
        this.unitsLoading = false;
      }
    );

    this.loadFeatureFlags();
    this.loadKeyQuantityTypes();

    EditingWbsRow.errorId = '';
    if (!this.wbsHierarchyId) {
      this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
        const wbsId = params['wbsId'];

        this.setWbsHierarchyId(wbsId);
      });
    }

    this.wbsLoadSave.wbsHierarchyUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((update) => {
      if (update) {
        this.wbsHierarchyWasUpdated(update);
      }
    });

    this.wbsLoadSave.wbsItemDeleted$.pipe(takeUntil(this.unsubscribe)).subscribe((deleted) => {
      if (deleted) {
        this.deleteWbsItemSucceeded(deleted.wbsItemId);
      }
    });

    if (this.wbsHierarchy) {
      this.setBreadcrumbs(this.wbsHierarchy.name);
    }
  }

  deleteWbsItemSucceeded(deletedId: string) {
    this.showSnackbar(this.translation.translate('wbs.itemsContainer.deleteSuccess'));
    this.wbsLoadSave.clearDeletedWbsItem();
  }

  importSucceeded() {
    // Reload after successful import
    this.busy = true;
    this.wbsLoadSave.getWbsHierarchy(this.wbsHierarchyId).subscribe((wh) => this.loadFromHierarchy(wh));
    EditingWbsRow.errorId = '';
    this.showSnackbar(this.translation.translate('wbs.itemsContainer.wbsImported'));

    this.wbsLoadSave.clearImportedItems();
  }

  importFailed(error: HttpErrorResponse) {
    const errorMessage = this.translation.translate('wbs.itemsContainer.noWbsImported');
    this.showSnackbar(errorMessage, SnackbarEntryMessageType.Error);
    console.log(errorMessage + '  Error status code: ' + error.error.status);
    this.wbsLoadSave.clearImportItemsFailed();
  }

  loadFailed(error: HttpErrorResponse) {
    const errorMessage = this.translation.translate('wbs.itemsContainer.loadFailed');
    this.showSnackbar(errorMessage, SnackbarEntryMessageType.Error);
    console.log(errorMessage + '  Error status code: ' + error.error.status);
    this.wbsLoadSave.clearLoadHierarchiesFailed();
  }

  wbsHierarchyWasUpdated(update: { wbsHierarchy: WbsHierarchy; patch: JsonPatch }) {
    if (this.wbsHierarchy && update.wbsHierarchy) {
      if (this.wbsHierarchy.id === update.wbsHierarchy.id) {
        const patchItem = update.patch.getReplacePatchItemByFieldName('name');
        if (patchItem) {
          this.wbsHierarchy.name = update.wbsHierarchy.name;
          this.setBreadcrumbs(update.wbsHierarchy.name);
        }
      }
    }

    this.wbsLoadSave.clearUpdatedWbsHierarchy();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.translationLanguageChanged.destroy();
    this._snackbarService.clearEntry();
    this.titleBarService.clear();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocus();
  }

  loadFromHierarchy(wbsHierarchy: WbsHierarchy) {
    const topLevelName = wbsHierarchy.wbsTypes[0]?.name ?? '';
    const multiLevel = wbsHierarchy.wbsTypes.length > 1;
    const key = multiLevel ? 'wbs.addLevel1WbsItemButtonToolTip' : 'wbs.addWbsItemButtonToolTip';
    this.addRowButtonTooltip = this.translation.translate(key, { levelName: topLevelName });
    //this.wbsLoaded = true;
    this.busy = false;

    this.wbsHierarchy = wbsHierarchy;

    this.wbsTypes = wbsHierarchy.wbsTypes;

    this.setBreadcrumbs(this.wbsHierarchy.name);
    this.setupTitleBarItem();

    this.wbsRows = this.buildEditingWbsRows(this.wbsTypes, 0);
    this.wbsItemsLoading = false;

    this.wbsImportOptions.availableItems = [];
    this.wbsImportOptions.mappedItems = [];
    const hierName = this.wbsHierarchy.name;
    for (let ix = 0; ix < this.wbsTypes.length; ix++) {
      const wt = this.wbsTypes[ix];
      const codeFieldDisplayName = this.translation.translate('wbs.importFieldDisplayNames.code', {
        hierarchyAndLevelName: hierName + ' ' + wt.name,
      });
      const nameFieldDisplayName = this.translation.translate('wbs.importFieldDisplayNames.name', {
        hierarchyAndLevelName: hierName + ' ' + wt.name,
      });
      const codeFieldName = wt.code + '.' + FieldPath.nameof<EditingWbsRow>('code');
      const nameFieldName = wt.code + '.' + FieldPath.nameof<EditingWbsRow>('name');
      const codeItem: FieldInfoBase = {
        fieldName: codeFieldName,
        fieldDisplayName: codeFieldDisplayName,
        dataType: DataType.String,
      };
      const nameItem: FieldInfoBase = {
        fieldName: nameFieldName,
        fieldDisplayName: nameFieldDisplayName,
        dataType: DataType.String,
      };
      this.wbsImportOptions.availableItems.push(codeItem);
      this.wbsImportOptions.availableItems.push(nameItem);
    }
  }

  get loadingData(): boolean {
    return this.wbsItemsLoading || this.unitsLoading || this.keyQuantityTypesLoading;
  }

  get hasWbsError(): boolean {
    const errorRow = this.allWbsRows.find((row) => row.wbsHasError);
    if (errorRow) {
      return true;
    }
    return EditingWbsRow.errorId !== '' && EditingWbsRow.errorId !== 'new';
  }

  wbsContainerStyleHeight(): string {
    if (!this.wbsHierarchy.clientId) {
      return 'calc(100vh - 290px)';
    } //for full screen system wbs

    return 'calc(100vh - 418px)'; //for estimate wbs side panel
  }

  addLevel() {
    if (!this.hasWbsError) {
      this.wbsRows.forEach((w) => {
        w.isExpanded = false;
      });

      const wbsType = this.wbsTypes[0];
      const wbs = new WbsItem();
      wbs.id = FieldUtils.createGuidString();
      wbs.wbsType = wbsType;
      wbsType.wbsItems.push(wbs);

      const wbsRow = new EditingWbsRow(wbs);
      wbsRow.isNewWbsRow = true;
      wbsRow.levelNumber = 1;
      wbsRow.isRowSelected = true;
      this.wbsRows.push(wbsRow);
      this.allWbsRows.push(wbsRow);
      this.allDisplayedWbsRows.push(wbsRow);
      EditingWbsRow.errorId = 'new';
      this.focusHelper.requestFocusOnId(WbsItemRowComponent.generateCodeElementId(wbsRow));
    }
  }

  get importText() {
    return this.translation.translate('importButton');
  }

  get wbsImportModalStyle(): { [key: string]: string } {
    let width = 990;
    let height = 820;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  onKeyUpWbsImport(event: KeyboardEvent) {
    switch (event.key) {
      case KeyboardEventKey.Enter:
        const ops = (this.wbsImportOptions = this.wbsImportPopup.importOptions);
        this.importWbs(ops);
        this.wbsImportModal.hide();
        break;
      case KeyboardEventKey.Escape:
        this.wbsImportModal.hide();
        break;
    }
  }

  showWbsImportModal() {
    this.wbsImportModal.show();
  }

  closeWbsImportModal(options: ImportOptions) {
    if (options) {
      this.wbsImportOptions = options;
      this.importWbs(options);
    }
    this.wbsImportModal.hide();
  }

  importWbs(options: ImportOptions) {
    if (!options || !options.file) {
      return;
    }

    const empty = { fieldName: '', fieldDisplayName: '', dataType: DataType.String } as FieldInfoBase;
    const mappedItems: FieldInfoBase[] = [];
    const availableItems = options.availableItems as FieldInfoBase[];
    for (let ix = 0; ix < options.mappedItems.length; ix++) {
      const mf = options.mappedItems[ix] as FieldInfoBase;
      let ixdisplay = -1;
      if (mf) {
        ixdisplay = availableItems.findIndex((fdn) => fdn.fieldName === mf.fieldName);
      }

      if (ixdisplay >= 0) {
        mappedItems.push(availableItems[ixdisplay]);
      } else {
        mappedItems.push(empty); // to maintain column order - this means don't import this column
      }
    }

    const formData: FormData = new FormData();
    formData.append('file', options.file, options.file.name);
    formData.append('columns', mappedItems.map((item) => item.fieldName).join('\t')); //tab separated list of field names. An empty column means don't import that column.
    formData.append('hasHeaders', options.hasColumnHeadings.toString());

    this.busy = true;
    this.wbsLoadSave.importItems(this.wbsHierarchyId, formData);
  }

  waitingForService() {
    return this.allWbsRows.some((wr) => wr.isCreateSaving || wr.isUpdateSaving);
  }

  // This component is displayed on top of EC for estimate WBS and system alternate
  breadcrumbClicked() {
    if (!this.waitingForService()) {
      this.exitPanel();
    } else {
      // wait up to 10 seconds, checking every half second
      let maxWaitLoops = 20;
      const millisecondDelay = 500;

      const intervalId = window.setInterval(() => {
        --maxWaitLoops;
        if (maxWaitLoops <= 0 || !this.waitingForService()) {
          window.clearInterval(intervalId);
          this.exitPanel();
        }
      }, millisecondDelay);
    }
  }

  exitPanel() {
    if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate || this.wbsCreateCaller === 'alternate') {
      //should update wbs name, in case it is updated in wbs settings panel. So emit wbs hierarchy also
      this.close.emit(this.wbsHierarchy);
    } else {
      this.router.navigate(['/wbs/list']);
    }
  }

  setBreadcrumbs(wbsHierarchyName: string) {
    let clickTitle = this.breadcrumbRootName ?? this.translation.translate('wbs.breadcrumbTitle');

    this.breadcrumbItems.clear();

    if (this.wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate) {
      this.title = this.translation.translate('wbs.title-est');
      this.breadcrumbItems.push(BreadcrumbItem.createClickItem(clickTitle, ''));
      this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(wbsHierarchyName));
    } else {
      this.title = this.translation.translate('wbs.title');
      this.breadcrumbItems.push(BreadcrumbItem.createClickItem(clickTitle, ''));
      this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(wbsHierarchyName));
    }
  }

  buildEditingWbsRows(wbsTypes: WbsType[], index: number, parentWbs?: EditingWbsRow): EditingWbsRow[] {
    const level1Rows: EditingWbsRow[] = [];

    wbsTypes[index].wbsItems
      .filter((wbsItem) => wbsItem.parentWbsItemId == parentWbs?.wbs.id)
      .sort(FieldUtils.compareCodeAndName)
      .forEach((wbsItem) => {
        if (!wbsItem.isUnassigedWbsItem) {
          const wbsRow = new EditingWbsRow(wbsItem);

          if (parentWbs) {
            wbsRow.editingWbsRowParent = parentWbs;
            wbsRow.levelNumber = parentWbs.levelNumber + 1;
            parentWbs.children.push(wbsRow);
          } else {
            wbsRow.levelNumber = 1;
            level1Rows.push(wbsRow);
          }

          this.allWbsRows.push(wbsRow);
          this.allDisplayedWbsRows.push(wbsRow);

          if (index + 1 < wbsTypes.length) {
            this.buildEditingWbsRows(wbsTypes, index + 1, wbsRow);
          }
        }
      });

    return level1Rows;
  }

  showSettings: boolean = false;

  openSettings() {
    if (this.settingsPanel) {
      this.showSettings = true;

      let lastModifiedDetails: { lastModified: Date; lastModifiedBy: string }[] = [];

      lastModifiedDetails = this.wbsTypes.map((h) => {
        return {
          lastModified: h.lastModified,
          lastModifiedBy: h.lastModifiedBy,
        };
      });

      lastModifiedDetails.push(
        ...this.allWbsRows
          .filter((wbs) => wbs.wbs.lastModified && wbs.wbs.lastModifiedBy)
          .map((h) => {
            return {
              lastModified: h.wbs.lastModified,
              lastModifiedBy: h.wbs.lastModifiedBy,
            };
          })
      );
      const item = lastModifiedDetails.max((item1, item2) => {
        if (item1.lastModified > item2.lastModified) {
          return 1;
        } else if (item1.lastModified < item2.lastModified) {
          return -1;
        }
        return 0;
      });
      this.wbsSettings.wbsHierarchy = this.wbsHierarchy;
      this.wbsSettings.wbsTypes = this.wbsTypes;
      this.wbsSettings.lastModified = item.lastModified;
      this.wbsSettings.lastModifiedBy = item.lastModifiedBy;
      this.wbsSettingsPanel.loadWbsSettingsData(this.wbsSettings, true);
      this.settingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettings = false;
    const wbs = this.allWbsRows.find((w) => w.wbsHasError);

    if (wbs) {
      wbs.setFocusOnErrorElement();
    }
  }

  // Snackbar stuff
  public showSnackbar(
    messageId: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this._snackbarService.show('WBS Items', messageType, messageId, actionType);
  }
}
