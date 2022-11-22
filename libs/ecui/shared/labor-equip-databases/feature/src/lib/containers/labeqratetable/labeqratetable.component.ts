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
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { takeUntil } from "rxjs/operators";
import { Subject, forkJoin, Subscription, Observable, of } from "rxjs";
import { AutoCompleteCustomEditor, SpreadsheetComponent } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet.component";
import { GridOptions, GridOptionsPopupComponent, RowHeight } from "libs/ecui/ui-common/src/lib/components/spreadsheet/grid-options-popup.component";
import { TranslocoService } from "@ngneat/transloco";
import { Menu } from "@grapecity/wijmo.input";
import { LabEqRateTableStatusBar } from "./labeqratetable-statusbar";
import {
  DataEntryMode,
  DataType,
  FieldPath,
  TranslationLanguageChanged,
  TrackableChange,
  ConditionCriteria,
  FocusHelper
} from "@hcworkspace/ecui/utils-common";
import { BsSimpleModalComponent, DataEntryLogic, DataEntryInfo, FindCommandExecuter, FindCommandNames, FindState, PanelToolbarItem, TextInputLogic, ViewTableRowsChangedReason, SpreadsheetColumnCommandNames } from "@hcworkspace/ecui/ui-common";
import { SidePanelComponent } from "libs/ecui/ui-common/src/lib/components/side-panel/side-panel.component";
import {
  BsConfirmModalComponent,
  ConfirmModalData,
} from "libs/ecui/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component";
import { SnackbarService } from "libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service";
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
} from "libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry";
import { BsComponentModalComponent } from "libs/ecui/ui-common/src/lib/components/modals/bs-component-modal.component/bs-component-modal.component";
import {
  ChangeMethod,
  CommandRouter,
  CommandState,
  ContextMenuCommand,
  KeyboardEventKey,
  PanelToolbarHelper,
  SpreadsheetRowCellCommandNames,
  ViewInfo,
  ViewOperationData,
  ViewRec,
  ViewRow,
  ViewState,
  UndoRedoStack,
  ViewPopupComponent,
  TextInputComponent,
} from "@hcworkspace/ecui/ui-common";
import { SpreadsheetClipboard } from "libs/ecui/ui-common/src/lib/components/spreadsheet/spreadsheet-clipboard/spreadsheet-clipboard";
import { ViewColumnInfo, ViewConditionInfo } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info";
import { SelectionCellRange, ViewSelection } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-selection";
import { ModalAdapter } from "libs/ecui/ui-common/src/lib/components/modals/modal-adapter";
import { HostListener } from "@angular/core";
import { SelectDialogComponent } from "libs/ecui/ui-common/src/lib/components/spreadsheet/select-dialog/select-dialog.component";
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { TablePopupComponent } from "libs/ecui/ui-common/src/lib/components/spreadsheet/table-popup/table-popup.component";
import { StateService } from "libs/ecui/shared/estimates/feature/src/lib/application-services/state.service";
import { ChooseBoxComponent, ChooseBoxData, EstimateChangeHelper, IsChoosable, ToolbarHelper, TypeId } from "@hcworkspace/ecui/shared/estimates/feature";
import { EstimateAutoCompleteCustomEditor } from "libs/ecui/shared/estimates/feature/src/lib/components/estimate/estimate-autocomplete-custom-editor";
import { LabEqRateTableMemberSpreadsheetRowCellCommandExecuter } from "./labeqratetable-member-spreadsheetrowcell-commandexecuter";
import { BaseRateColumn, LabEqRateTableDto, LabEqRateTableMemberDto, LabEqTradeDto, LabEqTradesFacade, LabEqType, MemberBaseRate, MemberUserRate, MockLabEqRateTableDto, MockLabEqTradeDto, UserRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { UserAppSettingManager, UserDataModelValue } from "@hcworkspace/ecui/shared/components";
import { LabEqRateTable, LabEqRateTableMemberRow, LabEqRateTableViewRecManager, LabEqTypeId } from "./labeqratetable-viewrec-manager";
import { TradePieceListCheckBox, TradePieceListCheckBoxChange, TradePieceListSidePanelComponent } from "../tradepiecelist-sidepanel/tradepiecelist-sidepanel.component";


export enum PtbItemNames {
  Info = "info",
  TradePieceList = "tradePieceList",
  BaseRate = "baseRate"
}

export enum LabEqUserRateColumnType {
  Percent = "percent",
  Amount = "amount"
}


@Component({
  // tslint:disable-next-line: component-selector
  selector: "twineworkspace-labeq-rate-table",
  templateUrl: "./labeqratetable.component.html",
  styleUrls: ["./labeqratetable.component.scss"]  
})
export class LabEqRateTableComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {
  public labEqRateTable = new LabEqRateTable(new LabEqRateTableDto());
  public allLabEqRateTables: { id: string, name: string}[] = [];
  public allLabEqTrades: LabEqTradeDto[] = [];
  public tradeCheckboxes: TradePieceListCheckBox[];
  public includeAllTrades = false;
  public labEqType = LabEqType.Labor;

  private focusHelper = new FocusHelper();
  private unsubscribe = new Subject<void>();
  private _selectionChangedSubscription: Subscription;
  private _selectedItemChangedSubscription: Subscription;
  private _itemFieldChangedSubscription: Subscription;
  private changeSubject: Subscription;
  public viewRecManager: LabEqRateTableViewRecManager;
  public customAutoCompleteEditor: EstimateAutoCompleteCustomEditor;
  public tradeCodeColumn = new ViewColumnInfo(FieldPath.nameof<LabEqRateTableMemberRow>("code"), "Trade Code", DataType.String, 100, "left");
  public tradeNameColumn = new ViewColumnInfo(FieldPath.nameof<LabEqRateTableMemberRow>("name"), "Trade Name", DataType.String, 200, "left");

  // keep track of what needs to be updated
  updatesRequired = { refreshGrid: false, refreshGridReasonConditions: false, refreshGridReasonSorts: false, calculateTotalsPage: false, updateAlternateActivation: false, refreshAlternateComponent: false };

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

  // Deleted rate table
  deleted = false;
  rateTablesUrl = "/labor/databases";

  @ViewChild("spreadsheet") spreadsheet: SpreadsheetComponent;
  @ViewChild("sidePanel") sidePanel: SidePanelComponent;
  @ViewChild("viewModal") viewModal: BsComponentModalComponent;
  @ViewChild("viewPopup") viewPopup: ViewPopupComponent;
  @ViewChild("gridDiv") gridDiv: ElementRef;
  @ViewChild("confirmModal") confirmModal: BsConfirmModalComponent;
  @ViewChild("chooseModal") chooseModal: BsComponentModalComponent;
  @ViewChild("chooseBox") chooseBox: ChooseBoxComponent;
  @ViewChild("selectModal") selectModal: BsComponentModalComponent;
  @ViewChild("selectDialog") selectDialogComponent: SelectDialogComponent;
  @ViewChild("findTextInput") findTextInput: TextInputComponent;
  @ViewChild("gridOptionsModal") gridOptionsModal: BsComponentModalComponent;
  @ViewChild("gridOptionsPopup") gridOptionsPopup: GridOptionsPopupComponent;
  @ViewChild("tableModal") tableModal: BsComponentModalComponent;
  @ViewChild("tablePopup") tablePopup: TablePopupComponent;
  @ViewChild("simpleModal", { static: true }) simpleModal: BsSimpleModalComponent;
  //@ViewChild("rateTableNameTextInput") rateTableNameTextInput: TextInputComponent;  
  //@ViewChild("baseRateNameTextInput") baseRateNameTextInput: TextInputComponent;  

  private destroying = false;
  //private entryOnBrowser: string;
  // isClipboardDeleteDisabled: boolean = false;
  // isClipboardCutDisabled: boolean = false;
  // isClipboardCopyDisabled: boolean = false;
  // isClipboardPasteDisabled: boolean = true;

  // For CanDeactivateGuard
  promptSaveSubject = new EventEmitter<boolean>();
  private deactivating = false;

  rateTableNameLogic = new TextInputLogic();
  readonly maxLengthRateTableName = LabEqRateTableDto.constraints.name.maxLength;
  readonly rateTableNameInputId = "rate-table-name-id";
  toolTipRateTableName = "";

  baseRateNameLogic = new TextInputLogic();
  readonly maxLengthBaseRateName = LabEqRateTableDto.constraints.name.maxLength;
  readonly baseRateNameInputId = "base-rate-name-id";
  toolTipBaseRateName = "";

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn"t select current view if these ops need to.
  viewMenuResult: ViewOperationData;

  // Panel toolbar
  expandCollapseTitles: string[] = ["Expand", "Collapse"];
  sidePanelTitle: string;
  selectedPanelToolbarName: string;

  public labEqRateTableStatusBar: LabEqRateTableStatusBar;
  public statusbarEntries: ViewColumnInfo[] = [];
  public statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => "";
  public undoRedoStack = new UndoRedoStack();
  private undoRedoActiveEntryChangedSubject: Subscription;
  
  tablesDataEntryInfo = new DataEntryInfo(DataEntryMode.ComboBox, "", DataType.String, "Rate Tables")
  tableListlogic = new DataEntryLogic("list-of-tables", "", this.tablesDataEntryInfo, () => {});
 
  // Helpers
  // tslint:disable: member-ordering
  panelToolbarHelper: PanelToolbarHelper;
  readonly toolbarHelper: ToolbarHelper = new ToolbarHelper(this.translation);

  @HostListener("window:focus", ["$event"])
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
    public labeqTradesFacade: LabEqTradesFacade,    
    public viewState: ViewState,
    public changeHelper: EstimateChangeHelper,
    public translation: TranslocoService,
    public readonly snackbarService: SnackbarService,
    private changeDetectionRef: ChangeDetectorRef,
    private licenseFacade: LicenseFacade,
    public readonly clipboard: SpreadsheetClipboard,
    private commandRouter: CommandRouter,
    private userAppSettingManager: UserAppSettingManager,    
  ) {
    // do this first
    if (this.licenseFacade) {
      this.licenseFacade.flagsLoaded$.pipe(takeUntil(this.unsubscribe)).subscribe(flagLoaded => {
        this.licenseFacade.featureFlagData$.pipe(takeUntil(this.unsubscribe)).subscribe(data => {
          if (flagLoaded && data != undefined) {
            this.featureEnableRateTables = data.Twine_LaborRate ?? false;
          }
        });
      });
    }

    this.viewRecManager = new LabEqRateTableViewRecManager(this.viewState, LabEqTypeId.RateTableMemberRowTypeId, translation, this.undoRedoStack); 
    this.viewState.viewRecManager = this.viewRecManager;

    this.customAutoCompleteEditor = new EstimateAutoCompleteCustomEditor(viewState, translation);

    this.findState = new FindState(this.translation);
    this.viewState.loadFindState(this.findState);
    this.userAppSettingManager.getSettings().subscribe(userDataModelValue => this.loadUserSettings(userDataModelValue));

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
    this.changeHelper.resetChanges();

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

    this._itemFieldChangedSubscription = this.viewState.itemFieldChanged$.subscribe(change => this.itemFieldChanged(change.id, change.fieldName, change.method));
    
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());

    const panels = this.createPanelToolbarItems();
    this.panelToolbarHelper = new PanelToolbarHelper([panels[0]]);

    this.labEqRateTableStatusBar = new LabEqRateTableStatusBar(this.viewState);
    this.statusbarEntryTextGetter = this.labEqRateTableStatusBar.statusbarEntryTextGetter;
    this.statusbarEntries = this.labEqRateTableStatusBar.statusbarEntries;
    this.languageChanged();
  }

  loadUserSettings(userDataModelValue: UserDataModelValue) {
    const componentSettings = userDataModelValue?.labEqRateTablePage;
  }

  writeUserSettings() {
    const userDataModelValue = {} as UserDataModelValue; // this variable is here for convenience, to access the properties. 

    userDataModelValue.labEqRateTablePage = { sidePanelOpen: this.sidePanel ? this.sidePanel.isVisible : false, sidePanelItemName: this.selectedPanelToolbarName};

    // we are sending only the addItemsToEstimateBrowser part for updating. 
    this.userAppSettingManager.setSettingByKeys(userDataModelValue.labEqRateTablePage, FieldPath.nameof<UserDataModelValue>("labEqRateTablePage"));    
  }
  
  get displayingDeletedRateTablePanel() {
    return this.deleted;
  }

  /* See note in ctor */
  // Once we have Signal R working, we will likely want trackable changes applied for history viewing when they return via Signal R
  // but for now I prefer to handle things locally until the history service is 100% stable and Signal R implemented.
  trackableChangeHappened(change: TrackableChange) {
    if (change) {
      const cm = this.changeHelper.toChangeModel(
        localStorage.getItem("userId"),
        localStorage.getItem("userName"),
        change
      );
      this.changeHelper.receiveChange(cm);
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
      let rows = this.viewState.getSelectedCellRows().filter(row => row && ! ViewRow.isDummyRow(row));
      const selectedItems = rows.length > 1 ?
        rows.map(row => { return { id: row.dataItem?.id, label: this.rowNumberPrefix.replace("[[value]]", (row.index + 1).toString()) + row.dataItem[fieldName] } }) :
        rows.map(row => { return { id: row.dataItem?.id, label: undefined } });
      this.changeHelper.selectItems(selectedItems, typeId);
    // } else {
    //   this.changeHelper.selectItems([], "");
    // }
  }

  gridSelectedItemChanged(row?: ViewRow) {
    let entity = row?.dataItem as ViewRec;
    let typeId = "";
  }

  itemFieldChanged(id: string, fieldName: string, method: ChangeMethod) {
    // if there is any special reponse to a change (e.g. changing UI)
  }

  updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
  }

  get gridOptionsModalStyle(): { [key: string]: string } {
    let width = 464;
    let height = 272;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }

  get tableModalStyle(): { [key: string]: string } {
    let width = 976;
    let height = 396;
    return {
      width: width + "px",
      left: "calc(50% - " + width / 2 + "px)",
      height: height + "px",
      top: "calc(50% - " + height / 2 + "px)",
    };
  }
  

  onToolbarButton(buttonId: string) {
    switch (buttonId) {
      case "refresh":
        this.executeRefresh();
        break;
        
      case "delete":
        this.executeDelete();
        break;
      case "cut":
        this.executeClipboardCut();
        break;
      case "copy":
        this.executeClipboardCopy();
        this.setFocusOnItem();
        break;
      case "paste":
        this.executeClipboardPaste();
        break;
      case "undo":
        this.executeUndo();
        break;
      case "redo":
        this.executeRedo();
        break;
      case "print":
        if (this.spreadsheet)
          this.spreadsheet.print(this.labEqRateTable.name, this.printExportFunctors);
        break;
      case "export":
        if (this.spreadsheet)
          this.spreadsheet.helper.export(this.labEqRateTable.name, this.printExportFunctors);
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
    if (this.spreadsheet)
      this.spreadsheet.updateMenuForSelection(selection);
    const row = this.viewState.getActiveRow();
    this.gridSelectedItemChanged(row);
    this.changeHistorySelectionChanged(selection);
  }

  setFocusOnItem() {
    const element = document.activeElement as HTMLElement;
    if (element)
      element.blur();

    this.viewState.setFocusOnGrid();
  }

  // Public for UT
  languageChanged() {
    this.rowNumberPrefix = this.translation.translate("changeHistory.rowNumberPrefix");

    this.tradeCodeColumn.fieldDisplayName = this.translation.translate("labeqratetable.fieldNames." + (this.labEqType == LabEqType.Equipment ? "pieceCode" : "tradeCode"));
    this.tradeNameColumn.fieldDisplayName = this.translation.translate("labeqratetable.fieldNames." + (this.labEqType == LabEqType.Equipment ? "pieceName" : "tradeName"));

    if (this.panelToolbarHelper)
      this.updatePanelToolbarTexts();

    this.updateToolbarButtonTooltips(undefined);

    this.changeHelper.languageChanged();
  }

  loadMockRateTableData() {
    this.allLabEqTrades =  MockLabEqTradeDto.getMockTrades();
    this.tradeCheckboxes = this.allLabEqTrades.map(trade => new TradePieceListCheckBox(trade));
    let rateTableId = this.labEqRateTable.id;
    let databaseId = this.labEqRateTable.databaseId;
    this.allLabEqTrades.forEach((trade, index) => {
      const dto: LabEqRateTableMemberDto  = { id: "m" + index, rateTableId: rateTableId, tradeId: trade.id, databaseId: databaseId, hidden: false, isDeleted: false } as LabEqRateTableMemberDto;
      const br: MemberBaseRate = { baseRate: 10, totalRate: 11 } as MemberBaseRate; 
      const ur: MemberUserRate = { value: 1, } as MemberUserRate; 
      const member = new LabEqRateTableMemberRow(dto, trade);
      member.baseRates.push(br);
      member.userRates.push(ur);
      this.labEqRateTable.members.push(member);
    });
    
    this.viewRecManager.viewRecParent = this.labEqRateTable;
  }

  defaultColumnName(translocoKey: string, index: number) {
    return this.translation.translate("fieldDisplayNames.labEqRateTable." + translocoKey).replace("[[index]]", (index + 1).toString());
  }

  createTotalRateColumn(index: number, baseRateColumnName: string): ViewColumnInfo {
    const fieldName = FieldPath.nameof<LabEqRateTableMemberRow>("baseRates") + "[" + index + "]." + FieldPath.nameof<MemberBaseRate>("totalRate");
    const fieldDisplayName = this.translation.translate("fieldDisplayNames.labEqRateTable.totalRate").replace("[[baseRateColumnName]]", baseRateColumnName);
    const rateColumn = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumn.dataEntryMode = DataEntryMode.None;
    rateColumn.nonEditable = true;
    return rateColumn;
  }

  createBaseRateColumn(index: number, baseRateColumnName?: string): ViewColumnInfo {
    const fieldName = FieldPath.nameof<LabEqRateTableMemberRow>("baseRates") + "[" + index + "]." + FieldPath.nameof<MemberBaseRate>("baseRate");
    const fieldDisplayName = baseRateColumnName ?? this.defaultColumnName("baseRate", index);

    const rateColumn = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumn.dataEntryMode = DataEntryMode.TextInput;
    return rateColumn;
  }

  createUserRateColumn(index: number): ViewColumnInfo {
    const fieldName = FieldPath.nameof<LabEqRateTableMemberRow>("userRates") + "[" + index + "]." + FieldPath.nameof<MemberUserRate>("value");
    const fieldDisplayName = this.defaultColumnName("userRate", index);

    const rateColumn = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Number, 80, "right", "C2");
    rateColumn.dataEntryMode = DataEntryMode.TextInput;
    return rateColumn;
  }

  initializeColumnsFromRateTable(labEqRateTable: LabEqRateTable) {
      
     // TODO: much to do here, this is temp


      const columns: ViewColumnInfo[] = [
        this.tradeCodeColumn,
        this.tradeNameColumn,
      ];
      
      labEqRateTable.baseRateColumns.forEach((br, index) => {
        const colInfoTotalRate = this.createTotalRateColumn(index, br.name ?? "");
        const colInfoBaseRate = this.createBaseRateColumn(index, br.name);
        if (br.name)
          colInfoBaseRate.fieldDisplayName = br.name;

        columns.push(colInfoTotalRate);
        columns.push(colInfoBaseRate);
      });

      labEqRateTable.userRateColumns.forEach((ur, index) => {
        let column = this.createUserRateColumn(index);
        columns.push(column);
      });

      this.viewInfo = new ViewInfo(LabEqTypeId.RateTableMemberRowTypeId, "Rate Table", "", undefined, columns);

      this.viewState.nonViewInfoConditions = LabEqRateTableComponent.getMemberConditions();

      this.viewState.setViewInfo(this.viewInfo);
      this.viewState.setFrozenColumnCount(2);
  }

  ngOnDestroy() {
    
    this.destroying = true;
    this.unsubscribe.next();
    this.unsubscribe.complete();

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
    let id = this.parseRateTableIdFromUrl(this.router.url);
    this.loadRateTableData(id);

    // this.modalAdapters.push(new ModalAdapter("selectModal", this.selectModal, this.selectDialogComponent));
    // this.modalAdapters.push(new ModalAdapter("tableModal", this.tableModal, this.tablePopup));
    // this.modalAdapters.push(new ModalAdapter("simpleModal",this.simpleModal));

    if (this.spreadsheet) {
      let keepers = [
          SpreadsheetColumnCommandNames.EditColumnFormat, 
          SpreadsheetColumnCommandNames.EditColumnLabel, 
          SpreadsheetColumnCommandNames.RemoveColumn, 
          //SpreadsheetRowCellCommandNames.Delete, 
          SpreadsheetRowCellCommandNames.Filldown];
      this.spreadsheet.menu.menuItemFilter = (item: ContextMenuCommand) => { return keepers.includes(item.name); };

      this.viewState.showInsertColumnModal = this.spreadsheet.showInsertColumnModal.bind(this.spreadsheet);
  }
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

    // Clear undo/redo stack
    // TODO: Revisit for navitation between EC and its WBS edit/create
    this.undoRedoStack.clear();

  }

  // toggleFind() {
  //   this.showFind = !this.showFind;
  // }

  // onSelectRow(id: string) {
  //   this.selectedLabEqRateTableId = id;
  // }

  // isLabEqRateTableNameUnique(name: string): boolean {
  //   const found = this.allLabEqRateTables.find(db => db.name === name);
  //   return found === undefined;
  // }

  // addLabEqRateTable(name: string): string {
  //   if (!name)
  //     return "Name must not be blank";
    
  //   if (! this.isLabEqRateTableNameUnique(name))
  //     return "Name must be unique";
    
  //   const db = new LabEqRateTableDto();
  //   db.id = Guid.create().toString();
  //   db.name = name;
  //   db.lastModified = new Date();
  //   this.allLabEqRateTables.push(db);
  //   this.selectedLabEqRateTableId = db.id;

  //   //TODO: save it in the db

  //   return "";
  // }

  // onCloseKeyDown(event) {
  //   switch (event.key) {
  //     case "Enter":
  //     case " ":
  //       this.onNewLabEqRateTableCancel();
  //       break;
  //   }
  // }

  // onNewLabEqNameKeyDown(event) {
  //   switch (event.key) {
  //     case "Enter":
  //       this.onNewLabEqRateTableOK();
  //       break;

  //     case "Escape":
  //       this.onNewLabEqRateTableCancel();
  //       break;
  //   }
  // }

  // onRenameLabEq(change: TrackableChangeUpdate) {
  //   const labEq = this.allLabEqRateTables.find(db => db.id === change.idOfRecord);

  //   const toValues = change.toValues;
  //   Object.keys(change.toValues).forEach(key => {
  //       //TODO: update the record
  //       const value = change.toValues[key];
  //   });
  // }

  // onClick() {
  //   this.selectedLabEqRateTableId = undefined;
  // }

  // findTextIn(findIn: string, text: string): boolean {
  //   if (!this.matchcase && !this.matchwholeword) {
  //     text = text.toLowerCase();
  //     return findIn.toLowerCase().includes(text);
  //   }
  //   else if (this.matchcase && !this.matchwholeword) {
  //     return findIn.includes(text);
  //   }
  //   else if (this.matchwholeword) {
  //     if (! this.matchcase) {
  //       findIn = findIn.toLowerCase();
  //       text = text.toLowerCase();
  //     }

  //     const ixFind = findIn.indexOf(text);
  //     if (ixFind < 0)
  //       return false;

  //     if ((ixFind === 0 || !findIn[ixFind - 1].isAlphaNumeric())
  //         && (ixFind + text.length === findIn.length || !findIn[ixFind + text.length].isAlphaNumeric())) {
  //           return true;
  //     }
  //   }

  //   return false;
  // }

  // doFindPrevious(text: string) {
  //   if (!text || !this.allLabEqRateTables || !this.allLabEqRateTables.length) {
  //     return;
  //   }

  //   if (!this.selectedLabEqRateTableId)
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables.last().id;

  //   //find the current selection
  //   let index = this.allLabEqRateTables.findIndex(db => db.id == this.selectedLabEqRateTableId)
  //   let start = index;
  //   let found = false;

  //   //search from start to beginning
  //   --index;
  //   while (index >= 0) {
  //     if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //       found = true;
  //       break;
  //     }

  //     --index;
  //   }

  //   if (! found) {
  //     //search from the end back to start
  //     index = this.allLabEqRateTables.length - 1;
  //     while (index >= start) {
  //       if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //         found = true;
  //         break;
  //       }
  
  //       --index;
  //     }
  //   }

  //   if (found) {
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //   }
  // }

  // doFindNext(text: string) {
  //   if (!text || !this.allLabEqRateTables || !this.allLabEqRateTables.length) {
  //     return;
  //   }

  //   if (!this.selectedLabEqRateTableId)
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[0].id;

  //   //find the current selection
  //   let index = this.allLabEqRateTables.findIndex(db => db.id == this.selectedLabEqRateTableId)
  //   let start = index;
  //   let found = false;

  //   //search from start to the end
  //   ++index;
  //   while (index < this.allLabEqRateTables.length) {
  //     if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //       found = true;
  //       break;
  //     }

  //     ++index;
  //   }

  //   if (! found) {
  //     //search from 0 back to start
  //     index = 0;
  //     while (index <= start) {
  //       if (this.findTextIn(this.allLabEqRateTables[index].name, text)) {
  //         found = true;
  //         break;
  //       }
  
  //       ++index;
  //     }
  //   }

  //   if (found) {
  //     this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //   }
  // }

  // findTextOnKeyUp(event: KeyboardEvent) {
  //   switch (event.key) {
  //     case "F3":
  //     case "Enter":
  //       if (event.shiftKey)
  //         this.doFindPrevious(this.findLogic.value);
  //       else
  //         this.doFindNext(this.findLogic.value);
  //       break;
  //     }
  // }

  // onFindPrevious() {
  //   this.doFindPrevious(this.findLogic.value);
  // }

  // onFindNext() {
  //   this.doFindNext(this.findLogic.value);
  // }

  // onmatchcaseClick() {
  //   this.matchcase = !this.matchcase;
  // }

  // onmatchwholewordClick() {
  //   this.matchwholeword = !this.matchwholeword;
  // }

  // get haveAnyDatabases() {
  //   return this.allLabEqRateTables && this.allLabEqRateTables.length;
  // }

  // duplicateSelectedLabEqRateTable() {
  //   //TODO: duplicate the selected labeqratetable
  // }

  // deleteSelectedLabEqRateTable() {
  //   //TODO: delete the selected labeqratetable
  //   if (this.selectedLabEqRateTableId) {
  //     const index = this.allLabEqRateTables.findIndex(db => db.id === this.selectedLabEqRateTableId);
  //     this.allLabEqRateTables.findAndRemove(db => db.id === this.selectedLabEqRateTableId);
  //     if (index < this.allLabEqRateTables.length) {
  //       this.selectedLabEqRateTableId = this.allLabEqRateTables[index].id;
  //     } else if (this.allLabEqRateTables.length) {
  //       this.selectedLabEqRateTableId = this.allLabEqRateTables.last().id;
  //     } else {
  //       this.selectedLabEqRateTableId = undefined;
  //     }
  //   }
  // }
  
  // editSelectedLabEqRateTable() {
  //   if (this.selectedLabEqRateTableId)
  //     this.router.navigate(['labor/tables', this.selectedLabEqRateTableId]);
  // }

  // private blankOutNewLabEqRateTableName() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input) {
  //     input.value = "";
  //   }
  // }

  // private setNewLabEqRateTableError(error: string) {
  //   const div = document.getElementById("new-labeqratetable-name-input-error") as HTMLElement;
  //   if (div) {
  //     if (error)
  //       div.style.backgroundColor = "white";
  //     else
  //       div.style.backgroundColor = "transparent";

  //     div.innerText = error;
  //   }
  // }

  // onShowCreateModal() {
  //   this.newLabEqRateTableModal.show();
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input)
  //     input.focus();
  // }

  // onChangeNewLabEqRateTableName() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   let error = "";
  //   if (input) {
  //     const name = input.value;
  //     const unique = this.isLabEqRateTableNameUnique(name);
  //     if (! unique) {
  //       error = "Name must be unique";
  //     }
  //   }

  //   this.setNewLabEqRateTableError(error);
  // }

  // onNewLabEqRateTableOK() {
  //   const input = document.getElementById("new-labeqratetable-name-input") as HTMLInputElement;
  //   if (input) {
  //     const error = this.addLabEqRateTable(input.value);
  //     if (error) {
  //       this.setNewLabEqRateTableError(error);
  //     } else {
  //       this.setNewLabEqRateTableError("");
  //       this.blankOutNewLabEqRateTableName();
  //       this.newLabEqRateTableModal.hide();
  //     }
  //   }
  // }

  // onNewLabEqRateTableCancel() {
  //   this.blankOutNewLabEqRateTableName();
  //   this.setNewLabEqRateTableError("");
  //   this.newLabEqRateTableModal.hide();
  // }

  // get newLabEqRateTableModalStyle(): { [key: string]: string } {
  //   let width = 600;
  //   let height = 200;
  //   return {
  //     width: width + 'px',
  //     left: 'calc(50% - ' + width / 2 + 'px)',
  //     height: height + 'px',
  //     top: 'calc(50% - ' + height / 2 + 'px)',
  //   };
  // }


  loadRateTableData(labEqRateTableId: string) {
      this.rateTableIsLoading = true;

      if ( ! this.labEqRateTable.labEqRateTableDto.baseRateColumns) {
        this.labEqRateTable.labEqRateTableDto.baseRateColumns = [ new BaseRateColumn()];
        this.labEqRateTable.labEqRateTableDto.baseRateColumns[0].name = "Regular Rates"; //this.defaultColumnName("baseRate", 0);
      }
      if ( ! this.labEqRateTable.labEqRateTableDto.userRateColumns) {
        this.labEqRateTable.labEqRateTableDto.userRateColumns = [ new UserRateColumn()];
        this.labEqRateTable.labEqRateTableDto.userRateColumns[0].name = this.defaultColumnName("userRate", 0);
        this.labEqRateTable.labEqRateTableDto.userRateColumns[0].valueType = LabEqUserRateColumnType.Percent;
      }

      this.labEqRateTable.name = "Rates for 2022";
      this.labEqRateTable.id = labEqRateTableId;
      this.labEqRateTable.databaseId = "d1";
      this.loadMockRateTableData();

      // //this.labeqRateTableFacade.loadAllLabEqRateTables();
      // //this.labeqRateTableFacade.allLabEqRateTables$.subscribe((allLabEqRateTables) => {
        this.allLabEqRateTables = [this.labEqRateTable];
      //     let allLabEqRateTables = MockLabEqRateTableDto.getMockRateTables();
      //     let labEqRateTableDto = allLabEqRateTables.firstOrDefault(dto => dto.id == labeqRateTableId);
      //     if (labEqRateTableDto) {
      //       this.laborRateTable = new LaborRateTableMemberRowParent(labEqRateTableDto);
      //     } else {
      //       this.laborRateTable = new LaborRateTableMemberRowParent(new LabEqRateTableDto());
      //       this.isNewLabEqRateTable = true;
      //       this.laborRateTable.name = "";
      //       //this.laborRateTable.type = this.labEqType;
      //       //this.labEqDbDto.id = databaseId;
      //     }

      //     this.labeqTradesFacade.loadAllLabEqTrades(labEqRateTableDto.databaseId);
      //     this.labeqTradesFacade.allLabEqTrades$.subscribe((allLabEqTrades) => {
      //       this.allLabEqTrades = allLabEqTrades;
      //     });    
            
      //     // this.databaseNameLogic.setValueDirect(this.labEqDbDto.name ?? "");
      //     // this.existingOtherLabEqDbNames = allLabEqDbs.filter(dto => dto.id !== databaseId).map(rec => rec.name ?? "");
           this.rateTableIsLoading = false;
      // //});
 
      this.gotLaborRateTableData();
  }


  parseRateTableIdFromUrl(url: string): string {
    let rateTableId: string;
    const tokens = url.substring(1).split("/");

    rateTableId = tokens[2];
    return rateTableId;
  }

  gotLaborRateTableData() {  
    this.labEqRateTableStatusBar.labEqRateTable = this.labEqRateTable;      
    this.panelToolbarHelper = new PanelToolbarHelper(this.createPanelToolbarItems());

    this.initializeColumnsFromRateTable(this.labEqRateTable);

    this.viewState.setFocusOnGrid();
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
    item.name = PtbItemNames.BaseRate;
    item.caption = "Base Rate";
    item.icon = "common:takeoffcalculator";
    item.isSvgIcon = true;
    items.push(item);


    return items;
  }

  calculateHeight() {
    if (!this.gridDiv) 
      return;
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

  confirmModalOk() {
  }

  confirmModalCancel() {
  }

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
      )];

      conds[1].booleanOr = false;

    return conds;
  }

  // Snackbar stuff
  showSnackbar(message: string, actionType = SnackbarEntryActionType.None) {
    this.snackbarService.show("twineworkspace-estimates", SnackbarEntryMessageType.Success, message, actionType);
  }

  get activeSidePanelIsInfo(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.Info && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsTradePieceList(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.TradePieceList && this.sidePanel && this.sidePanel.isVisible;
  }
  get activeSidePanelIsBaseRate(): boolean {
    return this.selectedPanelToolbarName === PtbItemNames.BaseRate && this.sidePanel && this.sidePanel.isVisible;
  }

  onPanelTooblarItem(name: string) {
    const item = this.panelToolbarHelper.items.firstOrDefault (pti => pti.name == name);
    const prefix = "labeqratetable.panelToolbar." + (item.translateKey ? item.translateKey : item.name);
    this.sidePanelTitle = this.translation.translate(prefix + ".panelTitle");

    switch (name) {
      case PtbItemNames.Info:
        // anything to init?
        break;

      case PtbItemNames.TradePieceList:
        // anything to init?
        break;

        case PtbItemNames.BaseRate:
          // anything to init?
          break;    }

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
    const prefix = "labeqratetable.panelToolbar.";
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
    const br = new BaseRateColumn();
    const index = this.labEqRateTable.baseRateColumns.length;
    br.name = this.defaultColumnName("baseRate", index);
    this.labEqRateTable.baseRateColumns.push(br);

    const colInfoTotalsRate = this.createTotalRateColumn(index, br.name);
    const colInfoBaseRate = this.createBaseRateColumn(index, br.name);
    this.viewInfo.columns.splice(-this.labEqRateTable.userRateColumns.length, 0, colInfoTotalsRate, colInfoBaseRate);
    
    this.viewState.columnsChanged(true);
  }

  addUserRateColumn() {
    const ur = new UserRateColumn();
    const index = this.labEqRateTable.userRateColumns.length;
    ur.name = this.defaultColumnName("userRate", index);
    ur.valueType = LabEqUserRateColumnType.Percent;
    this.labEqRateTable.baseRateColumns.push(ur);

    let column = this.createUserRateColumn(index);
    this.viewInfo.columns.push(column);

    this.viewState.columnsChanged(true);
  }

  onTradeChecked(change: TradePieceListCheckBoxChange) {
    if (change.id === TradePieceListSidePanelComponent.allCheckBoxId) {
      if ( change.isChecked)
        this.labEqRateTable.members.firstOrDefault(member => member.hidden = false);
    } else {
      const member = this.labEqRateTable.members.firstOrDefault(member => member.tradeId == change.id);
      if (member) {
        member.hidden = ! change.isChecked;
      }
    }

    this.viewState.refreshGrid(ViewTableRowsChangedReason.condition);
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

  gridCellClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) { 

  }

  gridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {
    const row = this.viewState.getRowAtIndex(event.rowIndex);
    const columnInfo = this.viewState.getColumnAtIndex(event.columnIndex);

    // if (row && columnInfo && this.isChoosable &&
    //   this.isChoosable(row.dataItem, columnInfo.fieldName).canOpenChooser) {
    //   this.openChooseBox(event.rowIndex, event.columnIndex, "m");
    // }
  }

  gridRowHeaderDblClicked(event: { event: MouseEvent; rowIndex: number }) {

  }

  gridRowHeaderClicked(event: boolean) {

  }

  gridClipboardChanged() {
    this.spreadSheetClipboardChanged();
  }

  gridCommandKeyPressed(event: KeyboardEvent) {
    if (event.key.length === 1) {
      const keyCharacter = event.key.toUpperCase();
      switch (keyCharacter) {
        case "C":
          event.preventDefault();
          this.executeClipboardCopy();
          break;

        case "V":
          event.preventDefault();
          this.executeClipboardPaste();
          break;

        case "X":
          event.preventDefault();
          this.executeClipboardCut();
          break;

        case "D":
          event.preventDefault();
          this.executeFilldown();
          break;

        case "Z":
          event.preventDefault();
          this.executeUndo();
          break;

        case "Y":
          event.preventDefault();
          this.executeRedo();
          break;

        case "F":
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
          }
          else {
            this.executeCommand(FindCommandNames.FindNext);
          }
          break;
        case KeyboardEventKey.F2:
          const selection = this.viewState.getSelection();
          // if (selection.isSingleCell)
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
    if (this.queryUndo())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Undo);

    this.gridSelectionChanged();

    return executed;
  }

  queryUndo(reloadFromCommandState = false): boolean {
    return this.queryCommand(SpreadsheetRowCellCommandNames.Undo, reloadFromCommandState);
  }

  executeRedo() {
    let executed = false;
    if (this.queryRedo())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Redo);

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

    if (this.queryFilldown())
      executed = this.commandRouter.execute(SpreadsheetRowCellCommandNames.Filldown);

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
          this.executeCommand(FindCommandNames.FindPrevious)
        } else {
          this.executeCommand(FindCommandNames.FindNext)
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

  changeBaseRateName() {
    const newName = this.baseRateNameLogic.value.trim();

    // figure out the active column

    // TODO save changed name
  }



  changeRateTableName() {
    const existsErrorCode = "nameAlreadyExists2";
    const newName = this.rateTableNameLogic.value.trim();
    const duplicateName = this.allLabEqRateTables.any(rt => rt.name == newName && rt.id != this.labEqRateTable.id);
    if (duplicateName) {
      this.rateTableNameLogic.errorCode = existsErrorCode;
    } else if (this.rateTableNameLogic.errorCode == existsErrorCode)
      this.rateTableNameLogic.errorCode = "";


    if (this.rateTableNameLogic.hasValue && ! this.rateTableNameLogic.errorCode) {
      this.labEqRateTable.name = newName;

      // TODO save changed name
    }
  }


  beginEditRateTableName() {
    this.focusHelper.requestFocusAndSelectOnId(this.rateTableNameInputId);
  }
}