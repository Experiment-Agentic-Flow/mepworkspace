import {
  Component,
  ViewChild,
  OnInit,
  OnDestroy,
  ElementRef,
  ChangeDetectorRef,
  EventEmitter,
  AfterViewChecked,
  AfterViewInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, take, takeUntil } from 'rxjs/operators';
import { forkJoin, Subject, Subscription } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';
import { Menu } from '@grapecity/wijmo.input';
import { LabEqRateTableStatusBar } from './labeqratetable-statusbar';
import {
  DataEntryMode,
  DataType,
  FieldPath,
  TranslationLanguageChanged,
  TrackableChange,
  ConditionCriteria,
  FocusHelper,
  FieldUtils,
  ColumnInfo,
} from '@hcworkspace/ecui/utils-common';
import {
  BsSimpleModalComponent,
  DataEntryLogic,
  DataEntryInfo,
  FindCommandExecuter,
  FindCommandNames,
  FindState,
  PanelToolbarItem,
  TextInputLogic,
  ViewTableRowsChangedReason,
  SpreadsheetColumnCommandNames,
  TextInputValidator,
  ToolbarItem,
  SpreadsheetComponent,
  GridOptionsPopupComponent,
  SidePanelComponent,
  TablePopupComponent,
  BsComponentModalComponent,
  BsConfirmModalComponent,
  SnackbarService,
  SpreadsheetClipboard,
  ViewColumnInfo,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  ViewConditionInfo,
  ViewSelection,
  TitleBarService,
  TitleBarMode,
  TextInputLogicMode,
  NameSearchProvider,
} from '@hcworkspace/ecui/ui-common';
import {
  ChangeMethod,
  CommandRouter,
  CommandState,
  ContextMenuCommand,
  KeyboardEventKey,
  PanelToolbarHelper,
  ToolbarHelper,
  SpreadsheetRowCellCommandNames,
  ViewInfo,
  ViewOperationData,
  ViewRec,
  ViewRow,
  ViewState,
  UndoRedoStack,
  ViewPopupComponent,
  TextInputComponent,
  SelectDialogComponent,
  ChooseBoxComponent,
  ModalAdapter
} from '@hcworkspace/ecui/ui-common';

import { HostListener } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
//import { ChooseBoxComponent, EstimateChangeHelper } from '@hcworkspace/ecui/shared/estimates/feature';
import { LabEqRateTableMemberSpreadsheetRowCellCommandExecuter } from './labeqratetable-member-spreadsheetrowcell-commandexecuter';
import {
  BaseRateColumn,
  LabEqRateTableDto,
  LabEqRateTableMemberDto,
  LabEqTradeDto,
  LabEqDbsFacade,
  LabEqType,
  MemberBaseRate,
  MemberUserRate,
  MockLabEqRateTableDto,
  MockLabEqTradeDto,
  UserRateColumn,
  MockLabEqRateTableMemberDto,
  LabEqUserRateColumnType,
  //LabEqActiveService,
  MockLabEqDbDto,
  LabEqDbDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  LabEqRateTable,
  LabEqRateTableMemberRow,
  LabEqRateTableViewRecManager,
  LabEqTypeId,
} from './labeqratetable-viewrec-manager';
import {
  TradePieceListCheckBox,
  TradePieceListCheckBoxChange
} from '../tradepiecelist-sidepanel/tradepiecelist-sidepanel.component';
import { runInThisContext } from "vm";
import { LabEqService } from '../../utils/labeq-service';
import { UserAppSettingManager } from 'libs/ecui/shared/components/src/user-appsettings/user-appsettings-manager';
import { UserDataModelValue } from 'libs/ecui/shared/components/src/models/user-app-data-model';
//import { LabEqBaseRateColumnRowComponent } from "../../components/base-rate-column-row/base-rate-column-row.component";
//import { LabEqUserRateColumnRowComponent } from "../../components/user-rate-column-row/user-rate-column-row.component";

export enum PtbItemNames {
  Info = "info",
  TradePieceList = "tradePieceList",
  BaseRates = "baseRates",
  UserRates = "userRates",
}

@Component({
  // tslint:disable-next-line: component-selector
  selector: "twineworkspace-labeq-rate-table",
  templateUrl: "./labeqratetable.component.html",
  styleUrls: ["./labeqratetable.component.scss"],
})
export class LabEqRateTableComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  public labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
  public allLabEqRateTableDtos: LabEqRateTableDto[] = [];
  public allRateTableMemberDtos: LabEqRateTableMemberDto[];
  public allLabEqTradeDtos: LabEqTradeDto[] = [];
  public tradeCheckboxes: TradePieceListCheckBox[];
  public includeAllTrades = false;
  public labEqType = LabEqType.Labor;
  public baseRateColumnRows: BaseRateColumnRow[] = [];
  public userRateColumnRows: UserRateColumnRow[] = [];
  public numberOfTradeColumns: number;

  private focusHelper = new FocusHelper();
  private unsubscribe = new Subject<void>();
  private _selectionChangedSubscription: Subscription;
  private _selectedItemChangedSubscription: Subscription;
  private _itemFieldChangedSubscription: Subscription;
  private changeSubject: Subscription;
  public viewRecManager: LabEqRateTableViewRecManager;
  //public customAutoCompleteEditor: EstimateAutoCompleteCustomEditor;
  public tradeCodeColumn = new ViewColumnInfo(FieldPath.nameof<LabEqRateTableMemberRow>("code"), "Trade Code", DataType.String, 100, "left");
  public tradeNameColumn = new ViewColumnInfo(FieldPath.nameof<LabEqRateTableMemberRow>("name"), "Trade Name", DataType.String, 200, "left");
  public activeGridRow: ViewRow;

  public disabled = false;
  setActiveTabIndex = -1;
  backgroundColor = "#FFFFFF";
  uniqueNames = [];
  isAddedOrDeleted: boolean;

  // keep track of what needs to be updated
  updatesRequired = {
    refreshGrid: false,
    refreshGridReasonConditions: false,
    refreshGridReasonSorts: false,
    calculateTotalsPage: false,
    updateAlternateActivation: false,
    refreshAlternateComponent: false,
  };

  //private estimateItemBeingEdited: EstimateItem; // Can use item id instead; just find item when applied
  //estimateItemForItemExplorer: EstimateItem; // Clone

  findState: FindState;

  modalAdapters: ModalAdapter[] = [];
  selectedFields: string[];

  viewInfo: ViewInfo;
  rateTableIsLoading = false;

  showAddItemScreen: boolean;

  featureEnableRateTables: boolean = false;

  memberSpreadCmdExecuter: LabEqRateTableMemberSpreadsheetRowCellCommandExecuter;

  findCmdExecuter: FindCommandExecuter;
  selectedTotalsPageItemId: string;
  focusedTotalsPageFieldName: string;
  private translationLanguageChanged: TranslationLanguageChanged;
  private rowNumberPrefix: string;

  includeSelectAllOption: TradePieceListCheckBox = {id: this.translation.translate('labEqRateTable.allTrades'), name: this.translation.translate('labEqRateTable.allTrades'), code: '', isChecked: false};

  // Deleted rate table
  deleted = false;
  rateTablesUrl = "/labor/databases";

  @ViewChild('spreadsheet') spreadsheet: SpreadsheetComponent;
  @ViewChild('sidePanel') sidePanel: SidePanelComponent;
  @ViewChild('viewModal') viewModal: BsComponentModalComponent;
  @ViewChild('viewPopup') viewPopup: ViewPopupComponent;
  @ViewChild('gridDiv') gridDiv: ElementRef;
  @ViewChild('confirmModal') confirmModal: BsConfirmModalComponent;
  @ViewChild('chooseModal') chooseModal: BsComponentModalComponent;
  @ViewChild('chooseBox') chooseBox: ChooseBoxComponent;
  @ViewChild('selectModal') selectModal: BsComponentModalComponent;
  @ViewChild('selectDialog') selectDialogComponent: SelectDialogComponent;
  @ViewChild('findTextInput') findTextInput: TextInputComponent;
  @ViewChild('gridOptionsModal') gridOptionsModal: BsComponentModalComponent;
  @ViewChild('gridOptionsPopup') gridOptionsPopup: GridOptionsPopupComponent;
  @ViewChild('tableModal') tableModal: BsComponentModalComponent;
  @ViewChild('tablePopup') tablePopup: TablePopupComponent;
  @ViewChild('simpleModal', { static: true }) simpleModal: BsSimpleModalComponent;

  private destroying = false;
  //private entryOnBrowser: string;
  // isClipboardDeleteDisabled: boolean = false;
  // isClipboardCutDisabled: boolean = false;
  // isClipboardCopyDisabled: boolean = false;
  // isClipboardPasteDisabled: boolean = true;

  // For CanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  valueAmountLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  readonly rateTableNameInputId = "rate-table-name";
  readonly baseRateNameInputIdPrefix = "base-rate-name-";

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn"t select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Panel toolbar
  expandCollapseTitles: string[] = ["Expand", "Collapse"];
  sidePanelTitle: string;
  selectedPanelToolbarName: string;
  selectedRatetableId: string;

  public labEqRateTableStatusBar: LabEqRateTableStatusBar;
  public statusbarEntries: ViewColumnInfo[] = [];
  public statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => "";
  public undoRedoStack = new UndoRedoStack();
  private undoRedoActiveEntryChangedSubject: Subscription;

  selectedMemberRow: ViewRow;
  selectedRateColumn: ColumnInfo;
  
  protected rateTablesDropListChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
    if (fieldName === FieldPath.nameof<LabEqRateTableDto>("id")) {
      const newRateTableId = newValue;
      const url = this.composeRateTableUrl(newRateTableId, this.labEqType);

      history.pushState(null, null, url);
      this.acquireAllData(newRateTableId);
    }
  };

  tablesDataEntryInfo = new DataEntryInfo(
    DataEntryMode.ComboBox,
    FieldPath.nameof<LabEqRateTableDto>("id"),
    DataType.String,
    "Rate Tables"
  );
  tableListlogic = new DataEntryLogic(
    "list-of-tables",
    this.labEqRateTable.id,
    this.tablesDataEntryInfo,
    this.rateTablesDropListChanged
  );

  toolbarItems = [
    //new ToolbarItem('refresh', 'refresh', SpreadsheetRowCellCommandNames.Refresh),
    //new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo),
    //new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo),
    new ToolbarItem('delete', 'delete', SpreadsheetRowCellCommandNames.Delete),
    //new ToolbarItem('cut', 'content_cut', SpreadsheetRowCellCommandNames.ClipboardCut),
    new ToolbarItem('copy', 'content_copy', SpreadsheetRowCellCommandNames.ClipboardCopy),
    new ToolbarItem('paste', 'content_paste', SpreadsheetRowCellCommandNames.ClipboardPaste),
    new ToolbarItem('print', 'print', SpreadsheetRowCellCommandNames.PrintView),
    new ToolbarItem('export', 'content_export', SpreadsheetRowCellCommandNames.ExportView),
  ];

  // Helpers
  // tslint:disable: member-ordering
  panelToolbarHelper: PanelToolbarHelper;
  readonly toolbarHelper: ToolbarHelper = new ToolbarHelper(this.translation, this.toolbarItems);

  @HostListener('window:focus', ['$event'])
  onFocus(event: FocusEvent): void {
    // Listening for focus to update clipboard has been moved to the spreadsheetClipboard
    //navigator.clipboard.readText().then((data) => {
    //  if(data?.trim().length > 0) {
    //    this.entryOnBrowser = data;
    this.gridSelectionChanged();
    this.spreadSheetSelectionChanged();
    this.queryClipboardPaste();
    //  }
    //}).catch(e => console.log(e));
  }

  // Alias so can be refereneces by angular HTML
  // tslint:disable-next-line: member-ordering
  //private changesLoaded = false;

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    //private navigationFacade: NavigationFacade,
    //public labeqRateTableFacade: LabEqRateTableFacade,
    public labEqDbsFacade: LabEqDbsFacade,
    public viewState: ViewState,
    //public changeHelper: EstimateChangeHelper,
    public translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
    public readonly titleBarService: TitleBarService,
    private changeDetectionRef: ChangeDetectorRef,
    private licenseFacade: LicenseFacade,
    public readonly clipboard: SpreadsheetClipboard,
    private commandRouter: CommandRouter,
    private userAppSettingManager: UserAppSettingManager,
    private labeqService: LabEqService     
  ) {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe((flagLoaded) => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
          if (flagLoaded && data != undefined) {
            this.featureEnableRateTables = data.Twine_LaborRate ?? false;
          }
        });
      });
    }

    this.viewRecManager = new LabEqRateTableViewRecManager(
      this.viewState,
      LabEqTypeId.RateTableMemberRowTypeId,
      translation,
      this.undoRedoStack
    );
    
    this.viewRecManager.updateRateTableMember = (row: LabEqRateTableMemberRow) => {
      if (this.labEqDbsFacade) {
        if ( ! row.isNewItem) {
          const existingMembers = row.labEqRateTable.memberRows.filter(i=> !i.isNewItem);
          let members = existingMembers.map(row=> row.memberDto);
          existingMembers.forEach(row=> {
            if(row) {
              this.addBaseRateAndCustomRateColumnId(row)
            }
          })
          this.labEqDbsFacade.updateRateTableMember(members);
        } else {
          this.addBaseRateAndCustomRateColumnId(row);
          row.memberDto.hidden = false;
          this.labEqDbsFacade.createRateTableMembers(row.memberDto);
          row.isNewItem = false;
        }
      }
    }

    this.viewState.viewRecManager = this.viewRecManager;

    //this.customAutoCompleteEditor = new EstimateAutoCompleteCustomEditor(viewState, translation);

    this.findState = new FindState(this.translation);
    this.viewState.loadFindState(this.findState);
    this.userAppSettingManager
      .getSettings()
      .subscribe((userDataModelValue) => this.loadUserSettings(userDataModelValue));

    /* Commented out to avoid adding more code. Since changeTimerId will get change notifications from time to time, this and that will result in
       duplicate rows in change UI, which requires extra code to create TrackableChange w/ id before sending to backend
    */
    // this.changeSubject = this.estimateViewRecManager.trackableChangeHappened$.subscribe((change) => {
    //   this.trackableChangeHappened(change);
    // });
    this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() =>
      this.refreshUndoRedoButtons()
    );
    // Now that ECH is injectable, reset changes from previous estimate
    // TODO: Remove when change backend is stable forever
    //this.changeHelper.resetChanges();

    this.findCmdExecuter = new FindCommandExecuter(this.findState);

    this.commandRouter.addCommandExecuter(this.findCmdExecuter);

    this.memberSpreadCmdExecuter = new LabEqRateTableMemberSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.modalAdapters
    );

    // assume EstimateItems to start with
    this.commandRouter.addCommandExecuter(this.memberSpreadCmdExecuter);
    this._selectionChangedSubscription = this.viewState.selectionChanged$.subscribe(() => {
      this.gridSelectionChanged();
    });

    this._selectedItemChangedSubscription = this.viewState.selectedItemChanged$.subscribe(() => {
      const row = this.viewState.getActiveRow();
      this.gridSelectedItemChanged(row);
      this.changeHistorySelectionChanged();
    });

    this._itemFieldChangedSubscription = this.viewState.itemFieldChanged$.subscribe((change) =>
      this.itemFieldChanged(change.id, change.fieldName, change.method)
    );

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    const panels = this.createPanelToolbarItems();
    this.panelToolbarHelper = new PanelToolbarHelper(panels);

    this.labEqRateTableStatusBar = new LabEqRateTableStatusBar(this.viewState);
    this.statusbarEntryTextGetter = this.labEqRateTableStatusBar.statusbarEntryTextGetter;
    this.statusbarEntries = this.labEqRateTableStatusBar.statusbarEntries;
    this.languageChanged();
  }

  addBaseRateAndCustomRateColumnId(row: LabEqRateTableMemberRow) {
    for (let i = 0; i < this.baseRateColumnRows.length; i++) {
      if (row && row.memberDto && row.memberDto.memberBaseRates[i] && (row.memberDto.memberBaseRates[i].baseRate || row.memberDto.memberBaseRates[i].totalRate)) {
        if(row.memberDto.memberBaseRates[i].baseRateColumnId) {
          row.memberDto.memberBaseRates[i].baseRateColumnId = row.memberDto.memberBaseRates[i].baseRateColumnId;
        } else {
          row.memberDto.memberBaseRates[i].baseRateColumnId = this.baseRateColumnRows[i].id;
        }
      } else {
        row.memberDto.memberBaseRates[i] = new MemberBaseRate();
        row.memberDto.memberBaseRates[i].baseRateColumnId = this.baseRateColumnRows[i].id;
        row.memberDto.memberBaseRates[i].baseRate = 0;
        row.memberDto.memberBaseRates[i].totalRate = 0;
        row.memberDto.memberBaseRates[i].rates = [];
      }
    }
    for (let i = 0; i < this.userRateColumnRows.length; i++) {
      if (row.memberDto.memberUserRates[i] && (row.memberDto.memberUserRates[i].amount || row.memberDto.memberUserRates[i].value)) {
        row.memberDto.memberUserRates[i].amount = row.memberDto.memberUserRates[i].amount? row.memberDto.memberUserRates[i].amount : 0;
        row.memberDto.memberUserRates[i].value = row.memberDto.memberUserRates[i].value? row.memberDto.memberUserRates[i].value : 0
        if(row.memberDto.memberUserRates[i].userRateColumnId) {
          row.memberDto.memberUserRates[i].userRateColumnId = row.memberDto.memberUserRates[i].userRateColumnId;
        } else {
          row.memberDto.memberUserRates[i].userRateColumnId = this.userRateColumnRows[i].id;
        }
      } else {
        row.memberDto.memberUserRates[i] = new MemberUserRate();
        row.memberDto.memberUserRates[i].amount = 0;
        row.memberDto.memberUserRates[i].value = 0;
        row.memberDto.memberUserRates[i].userRateColumnId = this.userRateColumnRows[i].id;
      }
    }
  }

  loadUserSettings(userDataModelValue: UserDataModelValue) {
    const componentSettings = userDataModelValue?.labEqRateTablePage;
  }

  writeUserSettings() {
    const userDataModelValue = {} as UserDataModelValue; // this variable is here for convenience, to access the properties.

    userDataModelValue.labEqRateTablePage = {
      sidePanelOpen: this.sidePanel ? this.sidePanel.isVisible : false,
      sidePanelItemName: this.selectedPanelToolbarName,
    };

    // we are sending only the addItemsToEstimateBrowser part for updating.
    this.userAppSettingManager.setSettingByKeys(
      userDataModelValue.labEqRateTablePage,
      FieldPath.nameof<UserDataModelValue>("labEqRateTablePage")
    );
  }

  get displayingDeletedRateTablePanel() {
    return this.deleted;
  }

  /* See note in ctor */
  // Once we have Signal R working, we will likely want trackable changes applied for history viewing when they return via Signal R
  // but for now I prefer to handle things locally until the history service is 100% stable and Signal R implemented.
  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      // const cm = this.changeHelper.toChangeModel(
      //   localStorage.getItem('userId'),
      //   localStorage.getItem('userName'),
      //   change
      // );
      // this.changeHelper.receiveChange(cm);
    }
  }

  get uiContext(): { components: { component: any; data: any }[] } {
    return {
      components: [
        { component: this, data: this.viewState.getViewInfo()?.id },
        { component: this.spreadsheet, data: undefined },
      ],
    };
  }

  changeHistorySelectionChanged(newSelection?: ViewSelection) {
    let fieldName = "";
    let typeId = "";

    if (!newSelection) 
      newSelection = this.viewState.getSelection();

    fieldName = FieldPath.nameof<LabEqTradeDto>("name");

    // if (fieldName && (newSelection.isSingleCell || newSelection.isBlockSelection || newSelection.isRowSelection)) {
    //if (fieldName) {
    let rows = this.viewState.getSelectedCellRows().filter((row) => row && !ViewRow.isDummyRow(row));
    const selectedItems =
      rows.length > 1
        ? rows.map((row) => {
            return {
              id: row.dataItem?.id,
              label: this.rowNumberPrefix.replace("[[value]]", (row.index + 1).toString()) + row.dataItem[fieldName],
            };
          })
        : rows.map((row) => {
            return { id: row.dataItem?.id, label: undefined };
          });
    //this.changeHelper.selectItems(selectedItems, typeId);
    // } else {
    //   this.changeHelper.selectItems([], "");
    // }
  }

  gridSelectedItemChanged(row?: ViewRow) {
    let member = row?.dataItem as ViewRec;
  }

  itemFieldChanged(id: string, fieldName: string, method: ChangeMethod) {
    // user edited a cell.
    let member = this.labEqRateTable.memberRows.firstOrDefault((m) => m.id === id);

    // TODO: any additional reponse to a change (e.g. changing UI, updating data to service)
  }

  updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
  }

  get gridOptionsModalStyle(): { [key: string]: string } {
    let width = 464;
    let height = 272;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  get tableModalStyle(): { [key: string]: string } {
    let width = 976;
    let height = 396;
    return {
      width: width + 'px',
      left: 'calc(50% - ' + width / 2 + 'px)',
      height: height + 'px',
      top: 'calc(50% - ' + height / 2 + 'px)',
    };
  }

  onToolbarButton(buttonId: string) {
    switch (buttonId) {
      case 'refresh':
        this.executeRefresh();
        break;

      case 'delete':
        this.executeDelete();
        break;
      case 'cut':
        this.executeClipboardCut();
        break;
      case 'copy':
        this.executeClipboardCopy();
        this.setFocusOnItem();
        break;
      case 'paste':
        this.executeClipboardPaste();
        break;
      case 'undo':
        this.executeUndo();
        break;
      case 'redo':
        this.executeRedo();
        break;
      case 'print':
        if (this.spreadsheet) this.spreadsheet.print(this.labEqRateTable.name, this.printExportFunctors);
        break;
      case 'export':
        if (this.spreadsheet) this.spreadsheet.helper.export(this.labEqRateTable.name, this.printExportFunctors);
        break;
    }
  }

  private refreshUndoRedoButtons() {
    this.queryUndo(true);
    this.queryRedo(true);
    this.updateToolbarButtonTooltips(undefined);
  }

  gridSelectionChanged() {
    const selection = this.viewState.getSelection();
    this.updateToolbarButtonTooltips(selection);
    if (this.spreadsheet) this.spreadsheet.updateMenuForSelection(selection);
    const row = this.viewState.getActiveRow();
    const changed = row != this.activeGridRow;
    if (changed) {
      this.activeGridRow = row;
      this.gridSelectedItemChanged(row);
      this.changeHistorySelectionChanged(selection);
    }
  }

  setFocusOnItem() {
    const element = document.activeElement as HTMLElement;
    if (element) element.blur();

    this.viewState.setFocusOnGrid();
  }

  // Public for UT
  languageChanged() {
    this.rowNumberPrefix = this.translation.translate("changeHistory.rowNumberPrefix");

    this.tradeCodeColumn.fieldDisplayName = this.translation.translate(
      "labEqRateTable.fieldNames." + (this.labEqType == LabEqType.Equipment ? "pieceCode" : "tradeCode")
    );
    this.tradeNameColumn.fieldDisplayName = this.translation.translate(
      "labEqRateTable.fieldNames." + (this.labEqType == LabEqType.Equipment ? "pieceName" : "tradeName")
    );

    if (this.panelToolbarHelper) this.updatePanelToolbarTexts();

    this.updateToolbarButtonTooltips(undefined);

    this.valueAmountLogic.localeChanged();

    //this.changeHelper.languageChanged();
  }

  defaultBaseRateColumnDisplayName() {
    return this.defaultColumnDisplayName("baseRate");
  }

  defaultUserRateColumnDisplayName(): string {
    return this.defaultColumnDisplayName("userRate");
  }

  defaultColumnDisplayName(translocoKey: string) {
    let defaultName: string;
    for (let count = 1; ; count++) {
      defaultName = this.translation
        .translate('fieldDisplayNames.labEqRateTable.' + translocoKey)
        .replace('[[index]]', count.toString());
        const br = [];
        if (translocoKey === 'baseRate') {
          br.push(this.baseRateColumnRows);
          const errorRows = this.baseRateColumnRows.filter(br => br.nameLogic.errorCode === "nameAlreadyExists2")
          if(errorRows.length > 0) {
          if (!br[0]?.any((baserate) => baserate.nameLogic._valueOriginal.toLowerCase() === defaultName.toLowerCase())) {
            break;
          }}
          else {
            if (!this.labEqRateTable.baseRateColumns?.any((baserate) => baserate.name.toLowerCase() === defaultName.toLowerCase())) {
              break;
            }
          }
        } else if (translocoKey === 'userRate') {
          br.push(this.userRateColumnRows);
          if (!br[0]?.any((userrate) => userrate.nameLogic._valueOriginal.toLowerCase() === defaultName.toLowerCase())) {
            break;
          }
        }
    }
    return defaultName;
  }

  createTotalRateColumnInfo(index: number, baseRateColumnName: string): ViewColumnInfo {
    const fieldName =
      FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates") +
      "[" +
      index +
      "]." +
      FieldPath.nameof<MemberBaseRate>("totalRate");
    const fieldDisplayName = this.translation
      .translate("fieldDisplayNames.labEqRateTable.totalRate")
      .replace("[[baseRateColumnName]]", baseRateColumnName);
    const rateColumnInfo = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumnInfo.dataEntryMode = DataEntryMode.None;
    rateColumnInfo.nonEditable = true;
    return rateColumnInfo;
  }

  createBaseRateColumnInfo(index: number, baseRateColumnName?: string): ViewColumnInfo {
    const fieldName =
      FieldPath.nameof<LabEqRateTableMemberRow>("memberBaseRates") +
      "[" +
      index +
      "]." +
      FieldPath.nameof<MemberBaseRate>("baseRate");
    const fieldDisplayName = baseRateColumnName ?? this.defaultBaseRateColumnDisplayName();

    const rateColumnInfo = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumnInfo.dataEntryMode = DataEntryMode.TextInput;
    return rateColumnInfo;
  }

  createUserRateColumnInfo(index: number, userRateColumnName?: string): ViewColumnInfo {
    const fieldName =
      FieldPath.nameof<LabEqRateTableMemberRow>("memberUserRates") +
      "[" +
      index +
      "]." +
      FieldPath.nameof<MemberUserRate>("amount");
    const fieldDisplayName = userRateColumnName ?? this.defaultUserRateColumnDisplayName();

    const rateColumnInfo = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumnInfo.dataEntryMode = DataEntryMode.TextInput;
    return rateColumnInfo;
  }

  initializeColumnsFromRateTable(labEqRateTable: LabEqRateTable) {
    const columns: ViewColumnInfo[] = [this.tradeCodeColumn, this.tradeNameColumn];

    this.numberOfTradeColumns = columns.length;
    //These changes are temporary code, so once they are persisted, will change the code and cover the UT.  
    if (labEqRateTable.baseRateColumns.length > 0) {
      labEqRateTable.baseRateColumns.forEach((br, index) => {
        const colInfoTotalRate = this.createTotalRateColumnInfo(index, br.name ?? "");
        const colInfoBaseRate = this.createBaseRateColumnInfo(index, br.name);

        columns.push(colInfoTotalRate);
        columns.push(colInfoBaseRate);
      });
    }

    if (labEqRateTable.userRateColumns.length > 0) {
      labEqRateTable.userRateColumns.forEach((ur, index) => {
        let colInfoUserRate = this.createUserRateColumnInfo(index, ur.name);

        columns.push(colInfoUserRate);
      });
    }

    this.viewInfo = new ViewInfo(LabEqTypeId.RateTableMemberRowTypeId, "Rate Table", "", undefined, columns);

    this.viewState.nonViewInfoConditions = LabEqRateTableComponent.getMemberConditions();

    this.viewState.setViewInfo(this.viewInfo);
    this.viewState.setFrozenColumnCount(this.numberOfTradeColumns);
  }

  initializePanelRows(labEqRateTable: LabEqRateTable) {
    if(!this.isAddedOrDeleted){
    this.baseRateColumnRows = [];
    if (this.labEqRateTable.baseRateColumns) {
      labEqRateTable.baseRateColumns.forEach((br) => {
        this.baseRateColumnRows.push(new BaseRateColumnRow(br));
      });
      
    this.isAddedOrDeleted = false;
    }
  }

  if(!this.isAddedOrDeleted){
    this.userRateColumnRows = [];
    if (this.labEqRateTable.userRateColumns) {
      labEqRateTable.userRateColumns.forEach((ur) => {
        this.userRateColumnRows.push(new UserRateColumnRow(ur));
      });
      this.isAddedOrDeleted = false;
    }
  }
  }

  ngOnDestroy() {
    this.destroying = true;
    this.unsubscribe.next();
    this.unsubscribe.complete();

    if (this.titleBarService.titleBarMode === TitleBarMode.LabEqRateTable)
      this.titleBarService.clear();

    this.translationLanguageChanged.destroy();

    // It"s a singleton hence no need to undef
    /* if (this.transition) {
      this.transition.ngOnDestroy();
      this.transition = undefined;
    } */

    this.unsubscribeAndClearSubscriptions();
  }

  unsubscribeAndClearSubscriptions() {
    // Make sure this code can be caled twice, for Units test code coverage.
    // That is to say, every thing here needs to follow the pattern
    // of if-test, unsubscribe, clear

    if (this._selectionChangedSubscription) {
      this._selectionChangedSubscription.unsubscribe();
      this._selectionChangedSubscription = undefined;
    }

    if (this._selectedItemChangedSubscription) {
      this._selectedItemChangedSubscription.unsubscribe();
      this._selectedItemChangedSubscription = undefined;
    }

    if (this._itemFieldChangedSubscription) {
      this._itemFieldChangedSubscription.unsubscribe();
      this._itemFieldChangedSubscription = undefined;
    }

    if (this.changeSubject) {
      this.changeSubject.unsubscribe();
      this.changeSubject = undefined;
    }
    // if (this.changeTimerId) {
    //   clearInterval(this.changeTimerId);
    //   this.changeTimerId = 0;
    // }

    if (this.undoRedoActiveEntryChangedSubject) {
      this.undoRedoActiveEntryChangedSubject.unsubscribe();
      this.undoRedoActiveEntryChangedSubject = undefined;
    }
  }

  ngAfterViewInit(): void {
    let idAndType = this.parseRateTableFromUrl(this.router.url);
    let id = idAndType.rateTableId;

    this.labEqType = idAndType.labEqType;
    this.acquireAllData(id);

    if (this.spreadsheet) {
      let keepers = [
        SpreadsheetColumnCommandNames.EditColumnFormat,
        SpreadsheetColumnCommandNames.EditColumnLabel,
        SpreadsheetColumnCommandNames.RemoveColumn,
        //SpreadsheetRowCellCommandNames.Delete,
        SpreadsheetRowCellCommandNames.Filldown,
      ];
      this.spreadsheet.menu.menuItemFilter = (item: ContextMenuCommand) => {
        return keepers.includes(item.name);
      };

      this.viewState.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this.spreadsheet);
    }

    this.labeqService.isCreateRateTableClicked$.pipe(filter((isCreate) => !!isCreate), takeUntil(this.unsubscribe)).subscribe((isCreate) => {
        this.selectPanelTooblarItem(PtbItemNames.Info);
        this.focusHelper.requestFocusAndSelectOnId(this.rateTableNameInputId);
    });
    
  }

  ngAfterViewChecked() {
    this.calculateHeight();
    this.validateSidePanelData();
    this.changeDetectionRef.detectChanges();
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    //   this.labeqRateTableFacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe((createdId) => {
    //     let id = createdId ? createdId.toString() : undefined; // not sure why createdId can be a number, but .toString() solves the problem
    //     this.labEqRateTableCreationSuccess(id);
    // });

    //this.navigationFacade.setIsSidebarExpanded(false);

    // TWINE does not use selectedRatetableId, there is never a selectedRatetableId!  
    // For some applications, the idea of a "selected" record is very useful.  But is almost always a mistake in TWINE.

    // this.labEqDbsFacade.selectedRatetableId$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedId) => {
    //   if(selectedId) {
    //     this.selectedRatetableId = selectedId;
    //     this.loadRateTableData(selectedId)
    //   }
    // })
    // Clear undo/redo stack
    // TODO: Revisit for navitation between EC and its WBS edit/create

    this.labEqDbsFacade.getUpdatedRateTable$
      .pipe(
        filter((updatedRateTable) => !!updatedRateTable),
        takeUntil(this.unsubscribe)
      )
      .subscribe((updatedRateTable) => {
        if(updatedRateTable) {
          this.labEqDbsFacade.loadAllRateTableMembers(updatedRateTable.id);
          this.labEqDbsFacade.rateTableMembersLoaded$.pipe(take(1)).subscribe(rateTableMembersLoaded => { 
            this.recalcOnChanges(true);
            this.gotLaborRateTableData();
          })
        }
      });

      this.titleBarService.selectedId$.subscribe((id) => {
        this.rateTableIsLoading = true;
        setTimeout(() => {
          const routerRateTableId =  this.parseRateTableFromUrl(this.router.url)
          if(id === routerRateTableId.rateTableId) {
            this.onCloseSidePanel();
            this.acquireAllData(id);
            this.refreshGrid();
          } 
        }, 1000);
      });

    this.undoRedoStack.clear();
  }

  acquireAllData(labEqRateTableId: string) {
    this.rateTableIsLoading = true;

    this.labEqDbsFacade.allRateTables$.pipe(take(1)).subscribe(allRateTables => {
      let rateTable = allRateTables.firstOrDefault(dto => dto.id == labEqRateTableId);
      if (rateTable && rateTable.databaseId) {
        this.labEqDbsFacade.setSelectedDbId(rateTable.databaseId);
        this.labEqDbsFacade.setSelectedRateTableId(labEqRateTableId);

        forkJoin([this.labEqDbsFacade.databases$.pipe(take(1)), this.labEqDbsFacade.allTrades$.pipe(take(1)), this.labEqDbsFacade.allRateTableMembers$.pipe(take(1))]).subscribe(results => {
          let allDatabases = results[0];
          let allTrades = results[1];
          let allRateTableMembers = results[2];
          
          let database = allDatabases ? allDatabases.firstOrDefault(dto => dto.id == rateTable.databaseId) : undefined;

          this.loadRateTableData(rateTable, database, allRateTables, allRateTableMembers, allTrades);

          this.rateTableIsLoading = false;
        }, 
        error => {
          console.log("LabEqRateTableComponent forkJoin failed: " + JSON.stringify(error));
          this.loadRateTableData(undefined, undefined, [], [], []);

          this.rateTableIsLoading = false;
        });
      }
    });
  }      

  setupInitialRateColumns(rateTableDto: LabEqRateTableDto, labEqType: LabEqType) {
    let prefix = "labEqRateTable."; 
    let key = prefix + ((labEqType === LabEqType.Equipment) ? "defaultEquipmentBaseRateColumnName" : "defaultLaborBaseRateColumnName");  
    let br = new BaseRateColumn();
    br.id = FieldUtils.createGuidString();
    br.name = this.translation.translate(key);
    rateTableDto.baseRateColumns = [ br ];

    key = prefix + "defaultUserRateColumnName";  
    let ur = new UserRateColumn();
    ur.id = FieldUtils.createGuidString();
    ur.name = this.translation.translate(key);
    rateTableDto.userRateColumns = [ ur ];
  }

  loadRateTableData(rateTableDto: LabEqRateTableDto, labEqDatabase: LabEqDbDto, allRateTableDtos: LabEqRateTableDto[], allRateTableMemberDtos: LabEqRateTableMemberDto[], allTradeDtos: LabEqTradeDto[]) {
    this.allLabEqTradeDtos = [];
    this.allRateTableMemberDtos = [];
    this.allLabEqRateTableDtos = allRateTableDtos;
    
    if (rateTableDto && labEqDatabase) {
      this.allLabEqRateTableDtos = allRateTableDtos.filter(dto => dto.databaseId === rateTableDto.databaseId);
      this.allLabEqTradeDtos = allTradeDtos.filter(t => t.databaseId === rateTableDto.databaseId).sort((a,b) => FieldUtils.compareStrings(a.code, b.code));
      this.allRateTableMemberDtos = allRateTableMemberDtos.filter(rtm => rtm.rateTableId === rateTableDto.id);
      this.allRateTableMemberDtos.sort((a,b) => {
        let cmp = 0;
        let aTrade = this.allLabEqTradeDtos.firstOrDefault(elem => elem.id === a.tradeId);
        let bTrade = this.allLabEqTradeDtos.firstOrDefault(elem => elem.id === b.tradeId);
        
        if (aTrade && bTrade) {
          cmp = FieldUtils.compareStrings(aTrade.code, bTrade.code);
        }

        return cmp;
      });

      if (rateTableDto.baseRateColumns == undefined && rateTableDto.userRateColumns == undefined) {
        this.setupInitialRateColumns(rateTableDto, labEqDatabase.type);
      }

      this.labEqRateTable = new LabEqRateTable(rateTableDto, labEqDatabase ? labEqDatabase.name : "", labEqDatabase ? labEqDatabase.type : LabEqType.Labor);
    } else {
      this.disabled = true;
      this.showSnackbar(this.translation.translate("labEqRateTable.loadFailed"), SnackbarEntryMessageType.Error);
    }

    this.titleBarService.titleBarMode = TitleBarMode.LabEqRateTable;
    this.titleBarService.setAllTitleBarItems(this.allLabEqRateTableDtos);
    this.titleBarService.setTitleBarItem(this.labEqRateTable);      


    this.tradeCheckboxes = this.allLabEqTradeDtos.map(trade => new TradePieceListCheckBox(trade));

    this.tableListlogic.comboBoxSource = this.allLabEqRateTableDtos;
    this.tableListlogic.comboBoxSelectedId = rateTableDto.id;

    if (!this.labEqRateTable.labEqRateTableDto.baseRateColumns) {
      this.labEqRateTable.labEqRateTableDto.baseRateColumns = [new BaseRateColumn()];
      this.labEqRateTable.labEqRateTableDto.baseRateColumns[0].id = FieldUtils.createGuidString();
      this.labEqRateTable.labEqRateTableDto.baseRateColumns[0].name = this.defaultBaseRateColumnDisplayName();
    }

    if (!this.labEqRateTable.labEqRateTableDto.userRateColumns) {
      this.labEqRateTable.labEqRateTableDto.userRateColumns = [new UserRateColumn()];
      this.labEqRateTable.labEqRateTableDto.userRateColumns[0].name = this.defaultUserRateColumnDisplayName();
      this.labEqRateTable.labEqRateTableDto.userRateColumns[0].id = FieldUtils.createGuidString();
      this.labEqRateTable.labEqRateTableDto.userRateColumns[0].valueType = LabEqUserRateColumnType.Amount;
    }

    this.assignMemberRows();

    // let rateTableId = this.labEqRateTable.id;
    // let databaseId = this.labEqRateTable.databaseId;

    // this.allLabEqTradeDtos.forEach((trade) => {
    //   let memberDto = this.allRateTableMemberDtos.firstOrDefault((mem) => mem.tradeId == trade.id);
    //   let isNewItem = false;
    //   if (!memberDto) {
    //     memberDto = new LabEqRateTableMemberDto();
    //     memberDto.id = FieldUtils.createGuidString(); 
    //     memberDto.rateTableId = rateTableId;
    //     memberDto.tradeId = trade.id;
    //     memberDto.databaseId = databaseId;
    //     memberDto.hidden = false;
    //     memberDto.isDeleted = false;
    //     isNewItem = true;
    //   }

    //   const member = new LabEqRateTableMemberRow(memberDto, trade, isNewItem, this.labEqRateTable);
    //   this.labEqRateTable.memberRows.push(member);
    // });

    this.labEqRateTable.memberRows.forEach(member=> {
      this.tradeCheckboxes.forEach(trade=> {
        if(trade.id === member.tradeId) {
          trade.isChecked = !member.hidden;
        } 
      })
    })

    this.viewRecManager.viewRecParent = this.labEqRateTable;

    this.gotLaborRateTableData();
    this.labEqRateTable.memberRows.forEach(member=> {
      if(member.isNewItem) {
        this.addBaseRateAndCustomRateColumnId(member);
      }
    })
  }

  assignMemberRows() {
    let rateTableId = this.labEqRateTable.id;
    let databaseId = this.labEqRateTable.databaseId;
    this.labEqRateTable.memberRows = [];

    this.allLabEqTradeDtos.forEach((trade) => {
      let memberDto = this.allRateTableMemberDtos.firstOrDefault((mem) => mem.tradeId == trade.id);
      let isNewItem = false;
      if (!memberDto) {
        memberDto = new LabEqRateTableMemberDto();
        memberDto.id = FieldUtils.createGuidString(); 
        memberDto.rateTableId = rateTableId;
        memberDto.tradeId = trade.id;
        memberDto.databaseId = databaseId;
        memberDto.hidden = true;
        memberDto.isDeleted = false;
        isNewItem = true;
      }
      const member = new LabEqRateTableMemberRow(memberDto, trade, isNewItem, this.labEqRateTable);
      this.labEqRateTable.memberRows.push(member);
    });
  }

  composeRateTableUrl(rateTableId: string, labEqType: LabEqType): string {
    const bIsEquip = labEqType == LabEqType.Equipment;
    const pathPrefix = bIsEquip ? "equipment/" : "labor/";
    return pathPrefix + "ratetable/" + rateTableId;
  }

  parseRateTableFromUrl(url: string): { rateTableId: string; labEqType: LabEqType } {
    let rateTableId: string;
    const parts = url.substring(1).split("/");
    let labEqType: LabEqType;
    if (parts[0].startsWith("labor")) 
      labEqType = LabEqType.Labor;
    else if (parts[0].startsWith("equip")) 
      labEqType = LabEqType.Equipment;

    rateTableId = parts[2];
    return { rateTableId: rateTableId, labEqType: labEqType };
  }

  gotLaborRateTableData() {
    this.labEqRateTableStatusBar.labEqRateTable = this.labEqRateTable;
    this.panelToolbarHelper = new PanelToolbarHelper(this.createPanelToolbarItems());

    this.initializeColumnsFromRateTable(this.labEqRateTable);
    this.initializePanelRows(this.labEqRateTable);

    this.viewState.setFocusOnGrid();
    this.activeGridRow = this.viewState.getActiveRow();
  }

  isDisabledBaseRateRow(rowIndex: number) {
    //if (this.disabled)
    //  return true;

    let logic = this.baseRateColumnRows[rowIndex].nameLogic;
    if ( ! logic)
        return false;

    let thisRowHasAnError = !!logic.errorCode;
    if (thisRowHasAnError)
        return false;

    const anyRowErrors = this.baseRateColumnRows.any(elem => {
        let rowIndex = this.baseRateColumnRows.indexOf(elem);
        logic = this.baseRateColumnRows[rowIndex].nameLogic;
        let thisRowHasAnError = logic ? !!logic.errorCode : false;
        if (thisRowHasAnError)
            return true;
        return false;
      });

    const disableThisRow = anyRowErrors;
    
    return disableThisRow;
  }

  isDisabledUserRateRow(rowIndex: number) {
    //if (this.disabled)
    //  return true;

    let logic = this.userRateColumnRows[rowIndex].nameLogic;
    if ( ! logic)
        return false;

    let thisRowHasAnError = !!logic.errorCode;
    if (thisRowHasAnError)
        return false;

    const anyRowErrors = this.userRateColumnRows.any(elem => {
        let rowIndex = this.userRateColumnRows.indexOf(elem);
        logic = this.userRateColumnRows[rowIndex].nameLogic;
        let thisRowHasAnError = logic ? !!logic.errorCode : false;
        if (thisRowHasAnError)
            return true;
        return false;
      });

    const disableThisRow = anyRowErrors;
    
    return disableThisRow;
  }


  onOpenSidePanel() {
    if (this.sidePanel) {
      // if (this.selectedPanelToolbarName === PtbItemNames.changeHistory && !this.changesLoaded) {
      //   this.changesLoaded = true;
      //   this.loadHistoryFromService(this.estimate);
      // }

      this.sidePanel.show();
    }
  }

  //removeEmptyRow() {
  //   this.removeNewRow = "true";
  //}

  onCloseSidePanel() {
    if (this.sidePanel) {
      this.sidePanel.isVisible = false;
    }
  }

  createPanelToolbarItems(): PanelToolbarItem[] {
    const items: PanelToolbarItem[] = [];
    let item = new PanelToolbarItem();
    item.name = PtbItemNames.Info;
    item.caption = "Info";
    item.icon = "info";
    items.push(item);

    item = new PanelToolbarItem();
    item.translateKey = this.labEqType == LabEqType.Equipment ? "pieceList" : "tradeList";
    item.name = PtbItemNames.TradePieceList;
    item.caption = "Trades/Pieces"; // this name willl get changed by lang files
    item.icon = this.labEqType == LabEqType.Equipment ? "equipment_cost" : "hard_hat";
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.BaseRates;
    item.caption = "Base Rates";
    item.icon = "base-rate.svg";
    item.isSvgIcon = true;
    items.push(item);

    item = new PanelToolbarItem();
    item.name = PtbItemNames.UserRates;
    item.caption = "User Rates";
    item.icon = "custom-rate.svg";
    item.isSvgIcon = true;
    items.push(item);

    return items;
  }

  calculateHeight() {
    if (!this.gridDiv) return;
    // 65=title bar height (131=66+65)
    // 102=62 + 40 (statusbar height)
    // TODO: Adjust height when statusbar is hidden?
    this.gridDiv.nativeElement.style.height = `calc(100% - 102px)`;
  }

  simplePopupOk() {
    // const modalAdapter = this.modalAdapters.firstOrDefault(mw => mw.id == "simpleModal");
    // if (modalAdapter) {
    //   modalAdapter.confirmClicked();
    // }
    // this.simpleModal.hide();
  }

  get showSidePanel(): boolean {
    return true;
  }

  canDeactivate() {
    // if (!this.viewHasBeenEdited) return true;

    // this.deactivating = true;
    // this.onPromptSaveView(undefined);
    return this.promptSaveSubject;
  }

  //MEPTW-4310 Grid is blank so refreshing it
  refreshGrid() {
    this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);

  }

  menuItemClicked(sender: Menu) {
    if (sender) {
      const command = sender.selectedItem as ContextMenuCommand;
      if (command && !command.disabled) {
        command.execute();
        if (
          command.name == SpreadsheetRowCellCommandNames.ClipboardCopy ||
          command.name == SpreadsheetRowCellCommandNames.ClipboardCut
        )
          this.spreadSheetClipboardChanged();
      }
      this.spreadSheetSelectionChanged();
    }
  }

  // // Item exclusion for print/export
  // // tslint:disable-next-line: member-ordering
  // private readonly specialFunctors = {
  //   itemExcludedFunc: (dataItem: object): boolean => false,
  //   beforePrintFunc: (dataItem: object): void => {
  //     // do domething?
  //   },
  //   afterPrintFunc: (dataItem: object): void => {
  //     // do cleanup of beforePrintFunc changes
  //   },
  // };

  get printExportFunctors() {
    return undefined;
  }

  confirmModalOk() {}

  confirmModalCancel() {}

  closeTableModal(event) {
    // if(event){
    //   const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "tableModal");
    //   if (modalAdapter) {
    //         modalAdapter.confirmClicked();
    //   }
    // }
    // this.tableModal.hide();
  }

  static getMemberConditions(): ViewConditionInfo[] {
    const conds = [
      new ViewConditionInfo(
        LabEqTypeId.RateTableMemberRowTypeId,
        FieldPath.nameof<LabEqRateTableMemberRow>("hidden"),
        "Hidden",
        DataType.Boolean,
        ConditionCriteria.EqualTo,
        false
      ),
      new ViewConditionInfo(
        LabEqTypeId.RateTableMemberRowTypeId,
        FieldPath.nameof<LabEqRateTableMemberRow>("isDeleted"),
        "Is Deleted",
        DataType.Boolean,
        ConditionCriteria.EqualTo,
        false
      ),
    ];

    conds[1].booleanOr = false;

    return conds;
  }

  // Snackbar stuff
  showSnackbar(message: string, messageType = SnackbarEntryMessageType.Success, actionType = SnackbarEntryActionType.None) {
    this.snackbarService.show("twineworkspace-estimates", messageType, message, actionType);
  }

  get activeSidePanelIsInfo(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.Info && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsTradePieceList(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.TradePieceList && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsBaseRate(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.BaseRates && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsUserRate(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.UserRates && this.sidePanel && this.sidePanel.isVisible;
  }

  onPanelTooblarItem(name: string) {
    const item = this.panelToolbarHelper.items.firstOrDefault((pti) => pti.name == name);
    const prefix = "labEqRateTable.panelToolbar." + (item.translateKey ? item.translateKey : item.name);
    this.sidePanelTitle = this.translation.translate(prefix + ".panelTitle");

    switch (name) {
      case PtbItemNames.Info:
        // anything to init?
        break;

      case PtbItemNames.TradePieceList:
        // anything to init?
        break;

      case PtbItemNames.BaseRates:
        // anything to init?
        break;

      case PtbItemNames.UserRates:
        // anything to init?
        break;
    }

    this.selectedPanelToolbarName = this.panelToolbarHelper.items.mustFind((it) => it.selected).name;
    this.onOpenSidePanel();
  }

  // routerUrlIncludes(value: string): boolean {
  //   return this.router && this.router.url.includes(value);
  // }

  selectPanelTooblarItem(name: string) {
    if (this.panelToolbarHelper.selectItem(name)) {
      this.onPanelTooblarItem(name);
    }
  }

  public showInfoPanel() {
    const name = this.panelToolbarHelper.findAndEnableItem();
    if (name) {
      this.onPanelTooblarItem(name);
    }
  }

  // TODO: Remove if not needed
  validateSidePanelData() {
    this.panelToolbarHelper.items.forEach((pt) => {
      if (pt.selected && pt.disabled) {
        pt.selected = false;
        this.showInfoPanel();
      }
    });
  }

  public updatePanelToolbarTexts() {
    const prefix = "labEqRateTable.panelToolbar.";
    this.panelToolbarHelper.updateItemTexts(prefix, this.translation);
    this.expandCollapseTitles[0] = this.translation.translate(prefix + "expand");
    this.expandCollapseTitles[1] = this.translation.translate(prefix + "collapse");

    // if (this.selectedPanelToolbarName) {
    //   const pti = this.panelToolbarHelper.items.firstOrDefault(item => item.name == this.selectedPanelToolbarName);
    //   const key = pti.translateKey ? pti.translateKey : pti.name;
    //   this.sidePanelTitle = this.translation.translate(prefix + key + ".panelTitle");
    // }
  }

  addBaseRateColumn() {
    this.isAddedOrDeleted = true;
    if (!this.labEqRateTable.baseRateColumns) 
      this.labEqRateTable.baseRateColumns = [];

    if (!this.labEqRateTable.userRateColumns) 
      this.labEqRateTable.userRateColumns = [];
    const baseRate = new BaseRateColumn();
    const index = this.labEqRateTable.baseRateColumns.length;
    baseRate.id = FieldUtils.createGuidString();
    baseRate.name = this.defaultBaseRateColumnDisplayName();
    this.labEqRateTable.baseRateColumns.push(baseRate);
    
    const colInfoTotalsRate = this.createTotalRateColumnInfo(index, baseRate.name);
    const colInfoBaseRate = this.createBaseRateColumnInfo(index, baseRate.name);
    if (this.labEqRateTable.userRateColumns.length > 0)
      this.viewInfo.columns.splice(-this.labEqRateTable.userRateColumns.length, 0, colInfoTotalsRate, colInfoBaseRate);
    else {
      this.viewInfo.columns.push(colInfoTotalsRate);
      this.viewInfo.columns.push(colInfoBaseRate);
    }

    this.baseRateColumnRows.push(new BaseRateColumnRow(baseRate))
    this.viewState.columnsChanged(true);
    this.labEqDbsFacade.addBaseRate(this.labEqRateTable.id, baseRate);
  }

  revertToOriginal(rows){
    rows.forEach((br) => br.nameLogic.revertToOriginal());
    rows.forEach((br) => br.name = br.nameLogic.value);
  }

  addUserRateColumn() {
    this.isAddedOrDeleted = true;
    const userRate = new UserRateColumn();
    userRate.id = FieldUtils.createGuidString();
    if (!this.labEqRateTable.userRateColumns) 
      this.labEqRateTable.userRateColumns = [];

      if (!this.labEqRateTable.baseRateColumns) 
      this.labEqRateTable.baseRateColumns = [];
    const index = this.labEqRateTable.userRateColumns.length;
    userRate.name = this.defaultUserRateColumnDisplayName();
    userRate.valueType = LabEqUserRateColumnType.Amount;
    userRate.sumTo = [];
    userRate.applyTo = '';
    this.labEqRateTable.userRateColumns.push(userRate);

    let column = this.createUserRateColumnInfo(index);
    this.viewInfo.columns.push(column);
    this.userRateColumnRows.push(new UserRateColumnRow(userRate))

    this.viewState.columnsChanged(true);

    this.labEqDbsFacade.addUserRate(this.labEqRateTable.id, userRate);
  }

  onTradeChecked(tradesCheckBoxChanged: TradePieceListCheckBox[]) {
    let isAllChecked = tradesCheckBoxChanged.find(i => i.id == this.includeSelectAllOption.id);
    let allMemberDtoChanges: LabEqRateTableMemberDto[] = [];

    if (isAllChecked && isAllChecked.isChecked) {
      this.updateMemberRows(allMemberDtoChanges, tradesCheckBoxChanged);
      if (allMemberDtoChanges.length) this.labEqDbsFacade.updateRateTableMember(allMemberDtoChanges);
    } else {
      this.tradeCheckboxes = tradesCheckBoxChanged;
      this.updateMemberRows(allMemberDtoChanges, tradesCheckBoxChanged);
      if(allMemberDtoChanges.length) {
        this.labEqDbsFacade.updateRateTableMember(allMemberDtoChanges);
      }
    }
    this.viewState.refreshGrid(ViewTableRowsChangedReason.condition);
  }

  updateMemberRows(allMemberDtoChanges: LabEqRateTableMemberDto[], tradesCheckBoxChanged: TradePieceListCheckBox[]) {
    this.labEqRateTable.memberRows.forEach(member => {
      if (member) {
        let trade = tradesCheckBoxChanged.find(i => i.id == member.tradeId);
        if(member.hidden == trade.isChecked) {
          member.memberDto.hidden = !trade.isChecked;
          if(!member.isNewItem) {
            allMemberDtoChanges.push(member.memberDto);
          }
        }
      }
    })
  }

  // //callbacks from choose box
  // isChoosable: IsChoosable = (item: object, fieldName: string): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } => {
  //   const obj = { isChoosableColumn: false, canOpenChooser: false, isReadOnly: false };

  //   // if (item instanceof EstimateItem) {
  //   //   const wifn = item.getWbsItemAndFieldName(fieldName);
  //   //   if (wifn) {
  //   //     obj.isChoosableColumn = true;
  //   //     obj.canOpenChooser = wifn.wbsItem != undefined && !(item instanceof EstimateItemParentFooter);
  //   //     obj.isReadOnly = item.fieldChangeAllowed(fieldName, ChangeMethod.SelectFromList);
  //   //   }
  //   // }
  //   return obj;
  // }

  // //method should be "k" for keyboard, or "m" for mouse
  // openChooseBox(rowIndex: number, columnIndex: number /*, event*/, method: string) {
  //   /*
  //   if (this.flexGrid.selection.col != this.flexGrid.selection.col2 ||
  //       this.flexGrid.selection.row != this.flexGrid.selection.row2) {
  //     return;
  //   }

  //   let row = this.flexGrid.selection.row;

  //   if (ViewRow.isDummyRow(this.flexGrid.rows[row]))
  //      return;

  //   let col = this.flexGrid.selection.col;
  //   let column = this.gridColumns[col];
  //   let fieldName = column.fieldName;
  //   let item = this.flexGrid.rows[row].dataItem;
  //   //let value = this.valueAtPath(item, fieldName);
  //   */
  //   const columns = this.viewState.getColumns();
  //   if (columnIndex >= columns.length)
  //     return;

  //   const column = columns[columnIndex];
  //   const fieldName = column.fieldName;

  //   const row = this.viewState.getRowAtIndex(rowIndex);
  //   if (ViewRow.isEmptyBottomRow(row))
  //     return;

  //   const item = row.dataItem;
  //   const value = this.viewState.getFieldValue(item, fieldName);

  //   //if callback functions are provided and the column is choosable
  //   // if (
  //   //   this.isChoosable &&
  //   //   //this.wbsChooser.getChooseBoxData &&
  //   //   this.isChoosable(item, fieldName).canOpenChooser
  //   // ) {
  //   //   //event.preventDefault();
  //   //   //event.stopPropagation();

  //   //   //get data to display in the choose box from the spreadsheet owner
  //   //   const chooseBoxData = new ChooseBoxData();//this.wbsChooser.getChooseBoxData(item, fieldName, value);

  //   //   //initialize the choose box
  //   //   this.chooseBox.initialize(chooseBoxData, true);
  //   //   this.chooseModal.show();
  //   // }
  // }

  // chooserClose(confirmClicked: boolean = false) {
  //   this.chooseModal.hide();
  //   this.viewState.setFocusOnGrid();
  // }

  // get chooseModalStyle(): { [key: string]: string } {
  //   //let style = { width: "500px", left: "calc(50% - 250px)", height: "50%" };
  //   const style = { width: "500px", left: "calc(50% - 250px)", height: "auto" };

  //   // if(this.flexGrid && this.flexGrid.hostElement){
  //   //   let element = this.flexGrid.hostElement;
  //   //   style["height"] = Math.round(element.clientHeight) + "px";
  //   //   style["top"] = Math.round(element.getBoundingClientRect().top) + "px";
  //   // }

  //   return style;
  // }

  spreadSheetSelectionChanged() {
    setTimeout(() => {
      this.queryDelete(true);
      this.queryClipboardCut(true);
      this.queryClipboardCopy(true);
      this.queryClipboardPaste(true);
    }, 1);
  }

  spreadSheetClipboardChanged() {
    setTimeout(() => {
      //this.spreadsheet.updateMenuForSelection();
      this.queryClipboardPaste(true);
    }, 1);
  }

  gridCellClicked(event: { event: MouseEvent | KeyboardEvent; rowIndex: number; columnIndex: number }) {
    this.valueAmountLogic.setInitialValue("");
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);
    let memberItem: LabEqRateTableMemberRow;
    if(row?.dataItem) {
      memberItem = row.dataItem as LabEqRateTableMemberRow;
    }
    this.selectedMemberRow = row;
    this.selectedRateColumn = columnInfo;

    if (row && columnInfo && memberItem) {
      const selection = this.viewState.getSelection();
      const selectedCellIsUserRateColumn = this.userRateColumnRows.find(i=> i.name === columnInfo.fieldDisplayName);
      let memberUserRate: MemberUserRate;
      if(memberItem && memberItem.memberUserRates && selectedCellIsUserRateColumn) {
        memberUserRate = memberItem.memberUserRates.find(i=> i.userRateColumnId === selectedCellIsUserRateColumn.id);
      }
      if (selection.isSingleCell && selectedCellIsUserRateColumn) {
        this.selectPanelTooblarItem(PtbItemNames.UserRates);
        this.setActiveTabIndex = 1;
        if(memberUserRate) {
          let value = memberUserRate.value;
          this.valueAmountLogic.setInitialValue(value? value : '');
        } else {
          this.valueAmountLogic.setInitialValue("");
        }
      } 
    }
   }

  gridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);

    // if (row && columnInfo && this.isChoosable &&
    //   this.isChoosable(row.dataItem, columnInfo.fieldName).canOpenChooser) {
    //   this.openChooseBox(event.rowIndex, event.columnIndex, "m");
    // }
  }

  gridRowHeaderDblClicked(event: { event: MouseEvent; rowIndex: number }) {}

  gridRowHeaderClicked(event: boolean) {}

  gridClipboardChanged() {
    this.spreadSheetClipboardChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    if (event.key.length === 1) {
      const keyCharacter = event.key.toUpperCase();
      switch (keyCharacter) {
        case 'C':
          event.preventDefault();
          this.executeClipboardCopy();
          break;

        case 'V':
          event.preventDefault();
          this.executeClipboardPaste();
          break;

        case 'X':
          event.preventDefault();
          this.executeClipboardCut();
          break;

        case 'D':
          event.preventDefault();
          this.executeFilldown();
          break;

        case 'Z':
          event.preventDefault();
          this.executeUndo();
          break;

        case 'Y':
          event.preventDefault();
          this.executeRedo();
          break;

        case 'F':
          event.preventDefault();
          this.executeCommand(FindCommandNames.ToggleFind);
          break;
      }
    } else {
      switch (event.key) {
        case KeyboardEventKey.Delete:
          this.executeDelete();
          break;
        case KeyboardEventKey.F3:
          event.preventDefault();
          if (event.shiftKey) {
            this.executeCommand(FindCommandNames.FindPrevious);
          } else {
            this.executeCommand(FindCommandNames.FindNext);
          }
          break;
        case KeyboardEventKey.F2:
          const selection = this.viewState.getSelection();
          //   this.openChooseBox(selection.range.row1, selection.range.column1, "k");
          break;
      }
    }
  }

  queryRefresh(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Refresh, reloadFromCommandState);
  }

  executeRefresh() {
    let executed = false;
    if (this.queryRefresh()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Refresh);
    }

    return executed;
  }

  executeCommand(cmdName: string) {
    this.commandRouter.execute(cmdName);
  }

  // This is a generic querier that also handles toolbar tooltip updates if refreshToolTip is not false
  // More refactoring must be done before this can be rolled out
  queryCommand(cmdName: string, reloadFromCommandState = false): boolean {
    const commandState = reloadFromCommandState ? new CommandState() : undefined;
    const canDo = this.commandRouter.query(cmdName, commandState);

    if (commandState) {
      commandState.isDisabled = !canDo; // should not actually bneed this, but in case someone is sloppy in a query handler
      this.toolbarHelper.updateFromCommandState(cmdName, commandState);
    }

    return canDo;
  }

  queryClipboardCopy(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCopy, reloadFromCommandState);
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardCopy);
  }

  executeClipboardCopy() {
    let executed = false;
    const clipBoardText = this.clipboard.clipboardAsText;
    //this.referredItemsForCut.clear();
    if (this.queryClipboardCopy()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardCopy);
    } else {
      //Cost type/NetCost/Grand total rows cannot be copied, but using ctrl + V if user copies the row,
      //the browser clipboard data is getting overwritten with a blank space. A work around to fix that.
      this.clipboard.clipboardAsText = clipBoardText;
      this.clipboard.endClipboardChange();
    }

    this.spreadSheetSelectionChanged();
    this.spreadSheetClipboardChanged();
    return executed;
  }

  executeUndo() {
    let executed = false;
    if (this.queryUndo()) executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Undo);

    this.gridSelectionChanged();

    return executed;
  }

  queryUndo(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Undo, reloadFromCommandState);
  }

  executeRedo() {
    let executed = false;
    if (this.queryRedo()) executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Redo);

    this.gridSelectionChanged();

    return executed;
  }

  queryRedo(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Redo, reloadFromCommandState);
  }

  queryClipboardPaste(reloadFromCommandState = false): boolean {
    //this.clipboard.readFromWebClipboardAPI();
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardPaste);
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardPaste, reloadFromCommandState);
  }

  executeClipboardPaste() {
    let executed = false;
    if (this.queryClipboardPaste())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardPaste);

    this.spreadSheetSelectionChanged();

    return executed;
  }

  queryClipboardCut(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.ClipboardCut);
    return this.queryCommand(SpreadsheetRowCellCommandNames.ClipboardCut, reloadFromCommandState);
  }

  executeClipboardCut() {
    let executed = false;

    if (this.queryClipboardCut()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.ClipboardCut);
    }

    this.spreadSheetSelectionChanged();
    this.spreadSheetClipboardChanged();

    return executed;
  }

  queryFilldown(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.Filldown);
    return this.queryCommand(SpreadsheetRowCellCommandNames.Filldown, reloadFromCommandState);
  }

  executeFilldown() {
    let executed = false;

    if (this.queryFilldown()) executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Filldown);

    this.spreadSheetSelectionChanged();

    return executed;
  }

  queryDelete(reloadFromCommandState = false): boolean {
    //return this.commandRouter.query(SpreadsheetRowCellCommandNames.Delete);
    return this.queryCommand(SpreadsheetRowCellCommandNames.Delete, reloadFromCommandState);
  }

  executeDelete() {
    let executed = false;
    //To make sure delete key is not working when delete icon is in disabled state
    //if (this.isClipboardDeleteEnabled) {
    if (this.queryDelete()) {
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Delete);
    }
    //}

    this.spreadSheetSelectionChanged();
    return executed;
  }

  findTextOnKeyDown(event: KeyboardEvent) {
    const key = event.key;
    const shift = event.shiftKey;

    switch (key) {
      case KeyboardEventKey.F3:
      case KeyboardEventKey.Enter:
        if (shift) {
          this.executeCommand(FindCommandNames.FindPrevious);
        } else {
          this.executeCommand(FindCommandNames.FindNext);
        }
        event.stopPropagation();
        event.preventDefault();
        break;
    }
  }

  //findTextInputCompleted() {
  //this.executeCommand(FindCommandNames.FindNext);
  //}

  findTextInputEscaped() {
    //this.executeCommand(FindCommandNames.Find);
    this.findState.findIsExpanded = false;
    this.setFocusOnItem();
  }

  // get selectModalStyle(): { [key: string]: string } {
  //   return { width: "600px", left: "calc(50% - 305px)", minheight: "484px", height: "auto", top: "calc(50% - 245px)" };
  // }

  // selectPopupApplyClicked(event: selectionInfo) {
  //   const modalAdapter = this.modalAdapters.firstOrDefault((mw) => mw.id == "selectModal");
  //   if (modalAdapter) {
  //     modalAdapter.confirmClicked(event);
  //   }
  // }

  updateBaseRateColumnRow(event: { row: BaseRateColumnRow; fieldName: string; oldValue: string }) {
    const fieldName = event.fieldName;
    const baseRateColumnRow = event.row;
    const oldValue = event.oldValue;

    if (fieldName === FieldPath.nameof<BaseRateColumnRow>("name"))
      this.changeBaseRateColumnName(baseRateColumnRow, oldValue);
  }

  deleteBaseRateColumnRow(event: { row: BaseRateColumnRow }) {
    const baseRateColumnRow = event.row;
    let index = this.baseRateColumnRows.indexOf(baseRateColumnRow);

    baseRateColumnRow.isDeleted = true;
    this.baseRateColumnRows = this.baseRateColumnRows.filter((ur) => !ur.isDeleted);

    const errorRows = this.baseRateColumnRows.filter(br => br.nameLogic.errorCode === "nameAlreadyExists2" && baseRateColumnRow.name.toLowerCase() === br.name.toLowerCase())

    this.checkDuplicateOnDelete(errorRows);

    this.labEqDbsFacade.removeBaseRate(this.labEqRateTable.id, this.labEqRateTable.baseRateColumns[index]);

    this.labEqRateTable.baseRateColumns.removeAtIndex(index);
    // this.labEqRateTable.memberRows.forEach((memberRow) => {
    //   memberRow.memberBaseRates.removeAtIndex(index);
    // });

    this.labEqRateTable.memberRows.forEach((memberRow) => {
      let memberBaseRate = memberRow.memberDto.memberBaseRates.find(i=> i.baseRateColumnId == baseRateColumnRow.id);
      memberRow.memberBaseRates.remove(memberBaseRate);
      // this.recalcOnChanges();
    });

    // point the index at the first column to delete
    const columnIndex = this.numberOfTradeColumns + index * 2;
    this.viewState.viewStateColumns.removeColumns([columnIndex, columnIndex + 1]);
  }

  checkDuplicateOnDelete(errorRows) {
    if (errorRows.length > 0) {
      errorRows[0].nameLogic.errorCode = '';
      const index = this.baseRateColumnRows.indexOf(errorRows[0]);
       let ciNewName = this.createBaseRateColumnInfo(index, errorRows[0].name);
       this.updateColumns(ciNewName);
       ciNewName = this.createTotalRateColumnInfo(index, errorRows[0].name);
       this.updateColumns(ciNewName);
      let i = 1;
      for (; i < errorRows.length; i++) {
        errorRows[i].nameLogic.errorCode = 'nameAlreadyExists2';
      }
      //this.viewState.updateColumns(this.viewState.columns);
      this.labEqDbsFacade.updateRateTable(this.labEqRateTable.labEqRateTableDto);
    }
  }

  fieldName(translocoKey: string, index: number) {
    return this.translation
      .translate("fieldDisplayNames.labEqRateTable." + translocoKey)
      .replace("[[index]]", (index).toString());
  }
  
  changedValueOrAmount() {
    const newValue = this.valueAmountLogic.floatingPointValue;
    if (this.valueAmountLogic.hasChanges && !this.valueAmountLogic.hasError) {
      const selectedCellIsUserRateColumn = this.userRateColumnRows.find(i => i.name === this.selectedRateColumn.fieldDisplayName);  
      const memberItem = this.selectedMemberRow.dataItem as LabEqRateTableMemberRow;  
      if (selectedCellIsUserRateColumn.userRateColumn.valueType == LabEqUserRateColumnType.Percent) {
        let memberUserRate = memberItem.memberUserRates.find(i => i.userRateColumnId === selectedCellIsUserRateColumn?.id);
        if (memberUserRate) {
          memberItem.memberDto.memberUserRates.firstOrDefault(x=>x.userRateColumnId === memberUserRate.userRateColumnId).value = newValue;
          let indexOfSelectedUserRateColumn = this.userRateColumnRows.indexOf(selectedCellIsUserRateColumn);
          let fieldname = this.fieldName("fieldName", typeof indexOfSelectedUserRateColumn === "number" ? indexOfSelectedUserRateColumn : 0);
            this.viewRecManager.fieldWasChanged(memberItem, fieldname, newValue, ChangeMethod.Unknown);
        } else {
          if(memberItem && memberItem.isNewItem) {
            let index = this.userRateColumnRows.indexOf(selectedCellIsUserRateColumn)
            let memberUserRates = new MemberUserRate();
            memberUserRates.userRateColumnId = selectedCellIsUserRateColumn.id;
            memberUserRates.value = newValue;
            memberUserRates.amount = 0;
            memberItem.memberDto.memberUserRates[index] = memberUserRates;
            this.viewRecManager.updateRateTableMember(memberItem);
          }
        }
      } else {
        return;
      }
    }
  }

  changeBaseRateColumnName(baseRateColumnRow: BaseRateColumnRow, oldValue:string) {
    
    const newName = baseRateColumnRow.nameLogic.value.trim();
    if(baseRateColumnRow.name != newName) {
      baseRateColumnRow.name = newName;
      
    }
    
    const index = this.baseRateColumnRows.indexOf(baseRateColumnRow);
    let dupBaseRateColumnName = this.baseRateColumnRows.firstOrDefault((bcr) => bcr != baseRateColumnRow && bcr.name.toLowerCase() == newName.toLowerCase());
    let dupCustomRateColumnName = this.userRateColumnRows.firstOrDefault((ucr) => ucr.name == newName);
    this.duplicateAndUniqueNames(this.baseRateColumnRows);
     this.uniqueNames.forEach((x)=>{
       if(x.nameLogic.errorCode === "nameAlreadyExists2" && !dupBaseRateColumnName && oldValue === x.name && x.name!==newName){
       x.nameLogic.errorCode = '';
       const index = this.baseRateColumnRows.indexOf(x);
       let ciNewName = this.createBaseRateColumnInfo(index, x.name);
       this.updateColumns(ciNewName);
       ciNewName = this.createTotalRateColumnInfo(index, x.name);
       this.updateColumns(ciNewName);
       }
     })
    

    if (dupBaseRateColumnName || dupCustomRateColumnName) {
    
      baseRateColumnRow.nameLogic.errorCode = "nameAlreadyExists2";
    } else {
      if(baseRateColumnRow.name != newName) {
        baseRateColumnRow.name = newName;
      } 

      else{
      let ciNewName = this.createBaseRateColumnInfo(index, newName);
      this.updateColumns(ciNewName);

      ciNewName = this.createTotalRateColumnInfo(index, newName);
      this.updateColumns(ciNewName);

      this.viewState.updateColumns(this.viewState.columns);

      this.labEqDbsFacade.updateRateTable(this.labEqRateTable.labEqRateTableDto);
      return;
    }
    }
  }

  duplicateAndUniqueNames(rows: any){

    const duplicateNames = rows
     .map(e => e['name'].toLowerCase())
     .map((e, i, final) => final.indexOf(e) !== i && i)
     .filter(obj=> rows[obj])
     .map(e => rows[e])
     if(duplicateNames.length === 0) rows.forEach((x)=>{
     if(x.nameLogic.errorCode === "nameAlreadyExists2")
     x.nameLogic.errorCode = '';
     if(this.labEqRateTable.baseRateColumns) {
     const index = this.baseRateColumnRows.indexOf(x);
     let ciNewName = this.createBaseRateColumnInfo(index, x.name);
     this.updateColumns(ciNewName);
     ciNewName = this.createTotalRateColumnInfo(index, x.name);
     this.updateColumns(ciNewName);
     }
     if(this.labEqRateTable.userRateColumns) {
      const index = this.userRateColumnRows.indexOf(x);
      let ciNewName = this.createUserRateColumnInfo(index);
      let match = this.viewState.columns.firstOrDefault((ci) => ci.fieldName == ciNewName.fieldName);
       if (match) {
         match.fieldDisplayName = x.name;
         match.label = match.fieldDisplayName;
       }
     }
    })
    this.uniqueNames = [];
    rows.filter(o => {
      if(this.uniqueNames.find(i => i.name.toLowerCase() === o.name.toLowerCase())) {
         return true
      }
      this.uniqueNames.push(o)
      return false;
     })

  }

  updateColumns(newName: ViewColumnInfo) {
    let match = this.viewState.columns.firstOrDefault((ci) => ci.fieldName == newName.fieldName);
    if (match) {
        match.fieldDisplayName = newName.fieldDisplayName;
        match.label = match.fieldDisplayName;
    }
  }

  updateUserRateColumnRow(event: { row: UserRateColumnRow; fieldName: string; oldValue?: string }) {
    const fieldName = event.fieldName;
    const userRateColumnRow = event.row;
    const oldValue = event.oldValue;

    if (fieldName === FieldPath.nameof<UserRateColumnRow>("name")) {
      this.changeUserRateColumnName(userRateColumnRow, oldValue);
    } else {
      this.labEqDbsFacade.updateRateTable(this.labEqRateTable.labEqRateTableDto);
      this.recalcOnChanges(true);
      this.getSelectedCellValue();
    }
  }
  getSelectedCellValue() {
    const selection = this.viewState.getSelection();
    if(selection) {
      const columIndex = selection.range.column1;
      const rowIndex = selection.range.row1;
      this.gridCellClicked({event: {} as MouseEvent, rowIndex: rowIndex, columnIndex: columIndex});
    }
  }

  recalcOnChanges(isSettingsChanged: boolean) {
    const selection = this.viewState.getSelection().range;
    let sel: { rowIndex: number, columnIndex: number } = { rowIndex: 0, columnIndex: 0 };
    if (selection) {
      sel.rowIndex = selection.row1;
      sel.columnIndex = selection.column1;
    }
    const row = this.viewState.getRowAtIndex(sel.rowIndex);
    let memberItem: LabEqRateTableMemberRow;
    if (row?.dataItem) {
      memberItem = row.dataItem as LabEqRateTableMemberRow;
    }
    if(memberItem) this.viewRecManager.fieldWasChanged(memberItem, undefined, undefined, ChangeMethod.Unknown, isSettingsChanged);
  }

  deleteUserRateColumnRow(event: { row: UserRateColumnRow }) {
    const userRateColumnRow = event.row;
    let index = this.userRateColumnRows.indexOf(userRateColumnRow);
    userRateColumnRow.isDeleted = true;
    this.userRateColumnRows = this.userRateColumnRows.filter((ur) => !ur.isDeleted);
    const errorRows = this.userRateColumnRows.filter(br => br.nameLogic.errorCode === "nameAlreadyExists2" && userRateColumnRow.name.toLowerCase() === br.name.toLowerCase())

    this.checkDuplicateOnDelete(errorRows);

    this.labEqDbsFacade.removeUserRate(this.labEqRateTable.id, this.labEqRateTable.userRateColumns[index]);

    this.labEqRateTable.userRateColumns.removeAtIndex(index);
    this.labEqRateTable.memberRows.forEach((memberRow) => {
      memberRow.memberUserRates.removeAtIndex(index);
    });

    const columnIndex = this.numberOfTradeColumns + this.baseRateColumnRows.length * 2 + index;
    this.viewState.viewStateColumns.removeColumn(columnIndex);
    this.userRateColumnRows.forEach(i=> i.isExpanded = false);
  }

  changeUserRateColumnName(userRateColumnRow: UserRateColumnRow, oldValue:string) {
    const index = this.userRateColumnRows.indexOf(userRateColumnRow);
    const newName = userRateColumnRow.nameLogic.value.trim();
    if(userRateColumnRow.name != newName) {
      userRateColumnRow.name = newName;
      
    }
    let dupNameInUserRateColumn = this.userRateColumnRows.firstOrDefault((ucr) => ucr != userRateColumnRow && ucr.name.toLowerCase() == newName.toLowerCase());
    let dupNameInBaseRateColumn = this.baseRateColumnRows.firstOrDefault((bcr) => bcr.name == newName);
    this.duplicateAndUniqueNames(this.userRateColumnRows)
    this.uniqueNames.forEach((x)=>{
      if(x.nameLogic.errorCode === "nameAlreadyExists2" && !dupNameInUserRateColumn && oldValue === x.name && x.name !== newName){
      x.nameLogic.errorCode = '';
      const index = this.userRateColumnRows.indexOf(x);
      let ciNewName = this.createUserRateColumnInfo(index);
      let match = this.viewState.columns.firstOrDefault((ci) => ci.fieldName == ciNewName.fieldName);
      if (match) {
        match.fieldDisplayName = x.name;
        match.label = match.fieldDisplayName;
      }
      }
    })
    if (dupNameInUserRateColumn || dupNameInBaseRateColumn) {
    
      userRateColumnRow.nameLogic.errorCode = "nameAlreadyExists2";
    } else {
      if (userRateColumnRow.name !== newName) {
        userRateColumnRow.name = newName;
      } else { 

      let ciNewName = this.createUserRateColumnInfo(index);
      let match = this.viewState.columns.firstOrDefault((ci) => ci.fieldName == ciNewName.fieldName);
      if (match) {
        match.fieldDisplayName = newName;
        match.label = match.fieldDisplayName;
      }

      this.viewState.updateColumns(this.viewState.columns);

      this.labEqDbsFacade.updateRateTable(this.labEqRateTable.labEqRateTableDto);
      return; }
      this.userRateColumnRows.forEach(i=> i.isExpanded = false);
      this.userRateColumnRows[index].isExpanded = true;
    }
  }

  updateRateTableModel(){
    this.labEqDbsFacade.updateRateTable(this.labEqRateTable.labEqRateTableDto);
  }

}

// this is a view  model for rows in the labeq tables
export class BaseRateColumnRow {
  public baseRateColumn: BaseRateColumn;
  public minLengthName = BaseRateColumn.constraints.name.minLength;
  public maxLengthName = BaseRateColumn.constraints.name.maxLength;
  public isExpanded = true;
  public isDeleted = false;
  public id: string; // this is just used for unique element ids, the record has no id of its own

  nameLogic: TextInputLogic;

  constructor(baseRateColumn: BaseRateColumn) {
    this.id = baseRateColumn.id; // this is just used for unique element ids, the record has no id of its own
    this.baseRateColumn = baseRateColumn;
    this.nameLogic = new TextInputLogic();
    this.nameLogic.setInitialValue(baseRateColumn.name);
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  validateNameBlur(): boolean {
    return TextInputValidator.validateRequired(this.nameLogic);
  }

  get label(): string {
    return this.baseRateColumn.name;
  }

  get name(): string {
    return this.baseRateColumn.name;
  }
  set name(value: string) {
    this.baseRateColumn.name = value;
  }
}

export class UserRateColumnRow {
  public userRateColumn: UserRateColumn;
  public memberUserRate: MemberUserRate;
  public minLengthName = UserRateColumn.constraints.name.minLength;
  public maxLengthName = UserRateColumn.constraints.name.maxLength;
  public isExpanded = false;
  public isDeleted = false;
  public id: string; // this is just used for unique element ids, the record has no id of its own

  public nameLogic: TextInputLogic;

  constructor(userRateColumn: UserRateColumn, memberUserRate?: MemberUserRate) {
    this.id = userRateColumn.id; // this is just used for unique element ids, the record has no id of its own
    this.userRateColumn = userRateColumn;
    this.memberUserRate = memberUserRate;
    this.nameLogic = new TextInputLogic();
    this.nameLogic.setInitialValue(userRateColumn.name);
    this.nameLogic.validatorKey = () => this.validateNameKey();
    this.nameLogic.validatorBlur = () => this.validateNameBlur();
  }

  validateNameKey(): boolean {
    return TextInputValidator.validateMaxLength(this.nameLogic, this.maxLengthName);
  }

  validateNameBlur(): boolean {
    return TextInputValidator.validateMinLength(this.nameLogic, this.minLengthName);
  }
  get value(): number {
    if (this.memberUserRate) return this.memberUserRate.value;

    return this.userRateColumn.value;
  }
  set value(value: number) {
    if (this.memberUserRate) this.memberUserRate.value = value;
    else this.userRateColumn.value = value;
  }

  get amount(): number {
    if (this.memberUserRate) return this.memberUserRate.amount;
  }
  set amount(value: number) {
    if (this.memberUserRate) this.memberUserRate.amount = value;
  }

  get label(): string {
    return this.userRateColumn.name;
  }

  get isPercent(): boolean {
    return this.userRateColumn.valueType === LabEqUserRateColumnType.Percent;
  }
  set isPercent(value: boolean) {
    this.userRateColumn.valueType = value ? LabEqUserRateColumnType.Percent : LabEqUserRateColumnType.Amount;
  }

  get name(): string {
    return this.userRateColumn.name;
  }
  set name(value: string) {
    this.userRateColumn.name = value;
  }
}
