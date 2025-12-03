import { Component, Input, Output, EventEmitter, ViewChild, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { AutoCompleteComponent, BsComboBoxComponent, StateService } from "@hcworkspace/ecui/ui-common";
import {
  FlexGrid, Row, SelectionMode, KeyAction, CellType, FormatItemEventArgs, CellRangeEventArgs
} from '@mescius/wijmo.grid';

import { Subject, Subscription } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { FlexGridUpdatableWrapper } from '@hcworkspace/ecui/ui-common';
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from '@hcworkspace/ecui/ui-common';
import { InsertColumnComponent } from './insert-column/insert-column.component';
import { UserAppDataViewModel, UserAppSettingsGridSettings, UserDataModelValue, UserAppSettingsApplication } from '@hcworkspace/ecui/ui-common-model';
import { TranslationLanguageChanged, FocusHelper, FormatParse, FieldPath } from '@hcworkspace/ecui/utils-common';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetHelper, IPrintExportFunctors } from './spreadsheet-helper';
import { PrintOptionComponent } from './print-option/print-option.component';
import { PrintOptions } from './print-option/print-options';
import { BsComponentModalComponent } from '@hcworkspace/ecui/ui-common'
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { SearchProvider, SuggestionSelection } from '@hcworkspace/ecui/ui-common';
import { ChangeMethod, ColumnInfo, DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';
import { CommandRouter, CommandState } from '@hcworkspace/ecui/ui-common';
import { CommandInfo } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { IsChoosable } from '@hcworkspace/ecui/ui-common';
import { ViewSelection } from '@hcworkspace/ecui/ui-common';
import { ViewColumn } from '@hcworkspace/ecui/ui-common';
import { ViewRec } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetColumnCommandExecuter } from './spreadsheet-command/spreadsheetcolumn-commandexecuter';
import { SpreadsheetColumnCommandNames } from './spreadsheet-command/spreadsheetcolumn-commandnames';
import { ColumnInfoOperations, ColumnOperationData, ColumnPopupComponent } from './column-popup.component';
import { SpreadsheetRowCellCommandNames } from './spreadsheet-command/spreadsheetrowcell-commandnames';
import { ToolbarHelper } from './toolbar/toolbar-helper';

import { EstimateItemCommandNames } from './estimate/estimateitem-commandnames'
import { GridOptions, RowHeight } from '@hcworkspace/ecui/ui-common-model';
import { UnitCustomEditor, UnitEditorComponent } from "./unit-editor/unit-editor.component";
import { take } from 'rxjs/operators';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { BannerService } from '@hcworkspace/ecui/ui-common';
import { SpreadsheetClipboard } from '@hcworkspace/ecui/ui-common';
import { ContextMenu, TwineContextMenu, ContextMenuCommand } from './twine-context-menu/twine-context-menu';
import { InputUtils } from '@hcworkspace/ecui/ui-common';
import { WjInputModule } from '@mescius/wijmo.angular2.input';
import { WjGridModule } from '@mescius/wijmo.angular2.grid';
import { NgClass, NgStyle } from '@angular/common';
import { ClipboardInstructionComponent } from './clipboard-instruction/clipboard-instruction.component';
import { GridOptionsPopupComponent } from './grid-options-popup.component';

export interface AutoCompleteCustomEditor {
  getTextLogic: (fieldName: string) => TextInputLogic;
  getSearchProvider: (fieldName: string) => SearchProvider;
  getPlaceholder: (fieldName: string) => string;
  getDisabled: (fieldName: string) => boolean;
  getShowingDropdown: (fieldName: string) => boolean;
  getSelectedIndex: (dataItem: object, fieldName: string) => number;

  getInitialValue: (item: {id: string}, fieldName: string) => string | number | undefined;
  setInitialValue: (item: {id: string}, fieldName: string) => void;

  onAutoCompleteSelected: (selected: SuggestionSelection, item: {id: string}, fieldName: string) => void;
  onAutoCompleteEntered: (item: {id: string}, fieldName: string) => void;

  reloadSuggestions(dataItem: object, fieldName: string);  
}


// = Old TWINE's SpreadsheetComponent
@Component({
  selector: 'twine-spreadsheet',
  templateUrl: './spreadsheet.component.html',
  styleUrls: ['./spreadsheet.component.css'],
  imports: [WjInputModule, WjGridModule, NgClass, NgStyle, UnitEditorComponent, AutoCompleteComponent, BsComboBoxComponent, BsComponentModalComponent, GridOptionsPopupComponent, ColumnPopupComponent, InsertColumnComponent, PrintOptionComponent, ClipboardInstructionComponent]
})
export class SpreadsheetComponent implements OnInit, AfterViewInit, OnDestroy {
  // Public for UT
  @ViewChild('flex', {static : true}) flexGrid: FlexGrid;
  @ViewChild('ctxMenu') ctxMenu: ContextMenu;
  // Generic modals like print or insertColumn can be here; others should stay at like EstimateComponent
  @ViewChild('insertColumnModal') insertColumnModal: BsComponentModalComponent;
  @ViewChild('insertColumn') insertColumn: InsertColumnComponent;
  @ViewChild('printModal') printModal: BsComponentModalComponent;
  @ViewChild('printOption') printOption: PrintOptionComponent;
  @ViewChild('columnModal') columnModal: BsComponentModalComponent;
  @ViewChild('columnPopup') columnPopup: ColumnPopupComponent;
  @ViewChild('clipboardModal') clipboardModal: BsComponentModalComponent;

  @Input() viewState: ViewState;//SpreadsheetViewState;
  //@Input() commandExecuter: SpreadsheetCommandExecuter;

  //callbacks for ChooseBox
  @Input() isChoosable: IsChoosable;
  @Input() customUnitEditor: UnitCustomEditor;
  @Input() customAutoCompleteEditor: AutoCompleteCustomEditor;
  @Input() moreMenuVisible = true;
  @Input() allowColumnReorder = false;

  // the spreadsaheet should be notifiing its parent, and not handle much on it's own
  @Output() cellClicked = new EventEmitter<{ event: MouseEvent, rowIndex: number, columnIndex: number}>();
  @Output() cellDblClicked = new EventEmitter<{ event: MouseEvent, rowIndex: number, columnIndex: number}>();
  @Output() gridSelectionChanged = new EventEmitter();
  @Output() clipboardChanged = new EventEmitter();
  @Output() rowHeaderDblClicked = new EventEmitter<{event: MouseEvent, rowIndex: number }>();
  @Output() rowHeaderClicked = new EventEmitter<{}>();
  @Output() commandKeyPressed = new EventEmitter<KeyboardEvent>();
  @Output() menuItemSelected = new EventEmitter<ContextMenu>();
  @Output() menuDropStateChange = new EventEmitter<ViewSelection>();
  @Output() actionKeyPressed = new EventEmitter<{ event: KeyboardEvent, rowIndex: number, columnIndex: number}>();
  @Output() refreshGrid = new EventEmitter();

  readonly headerSelectionBackgroundColor = "#80ADBF";
  readonly headerHighlightBackgroundColor = "#BFBFC6";
  readonly headerNormalBackgroundColor = "#EEEEEE";

  // TODO: Strange thing is More may not show up after changing view
  hoveringColumnIndex: number;
  public focusHelper = new FocusHelper();
  private unsubscribe = new Subject<void>();
  gridWrapper: FlexGridUpdatableWrapper;
  menu: TwineContextMenu;
  private translationLanguageChanged: TranslationLanguageChanged;

  gridTextInputLogic: TextInputLogic;
  private trueText: string;
  private falseText: string;
  private booleanComboBoxSource: {id: string; name: string}[];
  private printName: string;
  private printFunctors: IPrintExportFunctors;
  private _customEditorRow = -1;
  private _customEditorCol = -1;
  private _textEditorRow = -1;
  private _textEditorCol = -1;
  private customDroplistSource: {id: string; name: string}[] = [];
  private textEditInvalidEntry = false;
  public columnCommandExecuter: SpreadsheetColumnCommandExecuter;

  rowHeight = ViewRow.rowHeight;
  topAndBottomRowHeaderPadding = this.calctopAndBottomRowHeaderPadding();
  topAndBottomCellPadding = this.calctopAndBottomCellPadding();

  gridSettings:UserAppSettingsGridSettings;

  calctopAndBottomRowHeaderPadding() {
    var padding = Math.floor((this.rowHeight - 18) / 2) + "px";
    return padding;
  }

  calctopAndBottomCellPadding() {
    var padding = Math.floor((this.rowHeight - 21) / 2) + "px";
    return padding;
  }

  setGridOptions(gridOptions: GridOptions) {
    if (gridOptions.rowHeight == RowHeight.thin) {
      ViewRow.rowHeight = 23;
    } else if (gridOptions.rowHeight == RowHeight.medium) {
      ViewRow.rowHeight = 30;
    } else if (gridOptions.rowHeight == RowHeight.tall) {
      ViewRow.rowHeight = 38;
    }

    this.rowHeight = ViewRow.rowHeight;
    this.topAndBottomRowHeaderPadding = this.calctopAndBottomRowHeaderPadding();
    this.topAndBottomCellPadding = this.calctopAndBottomCellPadding();
  
    this.viewState.setRowHeight(ViewRow.rowHeight);

    //this.viewState.invalidateGrid();

    // Create a new object to avoid mutating read-only properties
    this.gridSettings = {
      ...this.gridSettings,
      gridOptions
    };

    this.gridSettings.gridOptions = gridOptions;

    const userDataModelValue = {} as UserDataModelValue;
    userDataModelValue.gridSettings = this.gridSettings;
    this.userAppSettingManager.setSettingByKeys(userDataModelValue.gridSettings.gridOptions, FieldPath.nameof<UserDataModelValue>("gridSettings")+'.'+FieldPath.nameof<UserAppSettingsGridSettings>("gridOptions"));
  }
  
  getGridOptions(): GridOptions {
    return this.gridSettings?.gridOptions;
  }

  //isClipboardDeleteEnabled: boolean = true;

  // spreadsheet should not know the underlying data
  //private estimateItemBeingEdited : EstimateItem;
  //estimateItemForItemExplorer : EstimateItem;

  helper: SpreadsheetHelper;
  commandState: CommandState;
  private bannerSub: Subscription;
  private userAppData: UserAppDataViewModel = new UserAppDataViewModel();

  constructor(
    private translation: TranslocoService,
    private commandRouter: CommandRouter,
    private commandInfo: CommandInfo,
    private clipboard: SpreadsheetClipboard,
    //private modalAdapters: ModalAdapter[],
    private bannerService: BannerService,
    private stateService: StateService,
    private userAppSettingManager: UserAppSettingManager,
  ) {

    if (this.stateService) {
      this.stateService.userSettings$.subscribe(userAppDataDto => {
        this.userAppData.loadFromDto(userAppDataDto);
      });
    }

    this.menu = new TwineContextMenu(this.commandRouter, this.commandInfo);
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.helper = new SpreadsheetHelper(this);
    this.initializeBooleanComboBoxData();
  }

  getGridTextInputElement(): HTMLInputElement {
    return document.getElementById('theGridTextInput') as HTMLInputElement;  
  }


  editColumnLabel(columnIndex: number) {
    const view = this.viewState.getViewInfo();
    if (columnIndex >= 0 && columnIndex < view.columns.length) {
      const columnInfo = view.columns[columnIndex];
      if (this.columnPopup && this.columnModal) {
        this.columnPopup.init(ColumnInfoOperations.EditColumnLabel, columnInfo, columnIndex);
        this.columnModal.show();
      }
    }
  }

  editColumnFormat(columnIndex: number) {
    const view = this.viewState.getViewInfo();
    if (columnIndex >= 0 && columnIndex < view.columns.length) {
      const columnInfo = view.columns[columnIndex];
      if (this.columnPopup && this.columnModal) {
        this.columnPopup.init(ColumnInfoOperations.EditColumnFormat, columnInfo, columnIndex);
        this.columnModal.show();
      }
    }
  }

  get columnModalStyle(): { [key: string]: string } {
    return this.columnPopup ? this.columnPopup.columnModalStyle : {};
  }

  closeColumnModal(data: ColumnOperationData) {
      // if View modal is cancelled, data will be unassigned
      if (data) {
          const op = data.operation;
          const view = this.viewState.getViewInfo();

          // May use command pattern
          switch (op) {
              case ColumnInfoOperations.EditColumnFormat:
              case ColumnInfoOperations.EditColumnLabel:
                this.viewState.columns[data.columnIndex] = data.columnInfo;
                view.changedByUser = true;
                this.viewState.updateColumns(this.viewState.columns);
                break;
          }
      }

      if (this.columnModal)
        this.columnModal.hide();
  }


  private get textEditorIsActive(): boolean {
    return this._textEditorRow !== -1 && this._textEditorCol !== -1;
  }

  private get customEditorIsActive(): boolean {
    return this._customEditorRow !== -1 && this._customEditorCol !== -1;
  }

  private saveItemChange(item: ViewRec, fieldName: string, newValue: any) {
    this.viewState.applyUserChange(item, fieldName, newValue, ChangeMethod.CellEdit);

    // It seems this is not needed, and interferes with entering values in cells.
    //const columnIndex = this.getSelectedSingleCellColumnIndex();
    //const column = this.gridColumns[columnIndex];
    //this.viewState.getViewStateCellEdit().cellEditEnded(newValue, item, column);
  }

  updateRegularCell(cancellable = false): boolean {
    if ( ! this.textEditorIsActive) {
      //not in edit mode
      return false;
    }

    const selection = this.viewState.getSelection();
    // Use grid's since ViewTable's rows may not setup by spreadsheet's UT
    //const row = this.viewState.getRowAtIndex(selection.range.row1);
    const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);
    //const row = this.flexGrid.rows[selection.range.row1];
    //const columnInfo = this.viewState.getColumnAtIndex(selection.range.column1);
    //const isNumberColumn = columnInfo !== undefined && columnInfo.dataType === DataType.Number;

    let valid = false;
    if (dc) {
      const item = dc.dataItem;
      const columnInfo = dc.columnInfo;
      if (item) {
        valid = true;
        const elem = this.getGridTextInputElement();

        if (elem && elem instanceof HTMLInputElement) {
          const existingText = this.viewState.getViewStateCellEdit().getGridEditText(item, columnInfo, true);
          const textValue = elem.value;

          // Do not use parsefloat, it does not work in other locales.
          // All parsing is already handled in cellEditEnded/gridEditTextToFieldValue
          //
          // if (isNumberColumn) {
          //   value = parseFloat(value);
          // }

          // const textValue : string = value.toString();

          if (textValue !== existingText) {

            // handle bad data entries - e.g. user mistyped a letter in a number, etc.
            if (cancellable) {
              const cancelEdit = this.viewState.getViewStateCellEdit().cellEditEnding(textValue, item, columnInfo);
              if (cancelEdit) {
                elem.focus();
                this.textEditInvalidEntry = true;
                return false;
              }
            }
            this.viewState.getViewStateCellEdit().cellEditEnded(textValue, item, columnInfo);
          }
        }
        this.customEditEnded(this._textEditorRow, this._textEditorCol);
      }
    }
    return valid;
  }

  updateItemBoolean(value: boolean) {
    const selection = this.viewState.getSelection();
    const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);

    if (dc) {
      const item = dc.dataItem;
      const columnInfo = dc.columnInfo;
      if (item) {
        //just to be sure we have a boolean, let's do the !! trick
        value = !!value;

        this.saveItemChange(item, columnInfo.fieldName, value);
        this.customEditEnded(this._customEditorRow, this._customEditorCol);
      }
    }
  }

  updateItemFromDroplist(textValue: string) {
    const selection = this.viewState.getSelection();
    const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);

    if (dc) {
      const item = dc.dataItem;
      const columnInfo = dc.columnInfo;

      if (item) {
        let value: string | number | boolean = textValue;
        if (columnInfo.dataType == DataType.Number) {
          value = parseFloat(textValue);
        }

        this.saveItemChange(item, columnInfo.fieldName, value);
        this.customEditEnded(this._customEditorRow, this._customEditorCol);
      }
    }
  }

  onAutoCompleteSelected(selected: SuggestionSelection) {
    if (this.customAutoCompleteEditor) {
      const selection = this.viewState.getSelection();
      const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);

      if (dc) {
        this.customAutoCompleteEditor.onAutoCompleteSelected(selected, dc.dataItem, dc.columnInfo.fieldName);
        this.customEditEnded(this._customEditorRow, this._customEditorCol);
      }
    }
  }

  onAutoCompleteEntered(value: string) {
    if (this.customAutoCompleteEditor) {
      const selection = this.viewState.getSelection();
      const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);

      if (dc) {
        this.customAutoCompleteEditor.onAutoCompleteEntered(dc.dataItem, dc.columnInfo.fieldName);
        this.customEditEnded(this._customEditorRow, this._customEditorCol);
      }
    }
  }

  // this will return the correct id for combobox selected item
  getCustomDroplistSelectedValue(row: { dataItem: object }, column: ColumnInfo) {
    let value = this.viewState.viewRecManager.fieldValueGetter(row.dataItem, column.fieldName);
    return value?.toString();
  }

  onCustomDroplistChanged(selectedId: string) {
    const item = this.customDroplistSource.find(i=> i.id === selectedId)
    if (item)
      this.updateItemFromDroplist(item.id);
  }

  onBooleanChanged(selectedId: string) {
    const item = this.booleanComboBoxSource.find(i=> i.id === selectedId)
    // because we use the ids of "true" and "false" in the combobox items
    const isTrue = item.id === true.toString();
    this.updateItemBoolean(isTrue);
  }

  // this will return the correct id for combobox selected item
  getBooleanComboBoxSelectedValue(row: { dataItem: object }, column: ColumnInfo) {
    let value: boolean = this.viewState.viewRecManager.fieldValueGetter(row.dataItem, column.fieldName);

    //just to be sure we have a boolean, let's do the !! trick
    value = !!value;

    // because we use the ids of "true" and "false" in the combobox items
    return value.toString();
  }

  get autoCompleteSearchProvider(): SearchProvider {
    if (this.customAutoCompleteEditor) {
      const columnInfo = this.getSelectedSingleCellColumnInfo();
      if (columnInfo) {
        return this.customAutoCompleteEditor.getSearchProvider(columnInfo.fieldName);
      }
    }

    return undefined;
  }

  get autoCompleteTextInputLogic(): TextInputLogic {
    if (this.customAutoCompleteEditor) {
      const columnInfo = this.getSelectedSingleCellColumnInfo();
      if (columnInfo) {
        return this.customAutoCompleteEditor.getTextLogic(columnInfo.fieldName);
      }
    }

    return undefined;
  }

  get autoCompletePlaceholder(): string {
    if (this.customAutoCompleteEditor) {
      const columnInfo = this.getSelectedSingleCellColumnInfo();
      if (columnInfo) {
        return this.customAutoCompleteEditor.getPlaceholder(columnInfo.fieldName);
      }
    }

    return "";
  }

  get autoCompleteDisabled(): boolean {
    if (this.customAutoCompleteEditor) {
      const columnInfo = this.getSelectedSingleCellColumnInfo();
      if (columnInfo) {
        return this.customAutoCompleteEditor.getDisabled(columnInfo.fieldName);
      }
    }

    return false;
  }  

  get autoCompleteSelectedIndex(): number {
    if (this.customAutoCompleteEditor) {
      const selection = this.viewState.getSelection();
      const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);
      if (dc) {
        return this.customAutoCompleteEditor.getSelectedIndex(dc.dataItem, dc.columnInfo.fieldName);
      }
    }

    return -1;
  }

  //allow the dropdown to display in the grid
  onAutoCompleteDropdownChanged(show: boolean) {
    if (show) {
      if (this.customAutoCompleteEditor) {

        const selection = this.viewState.getSelection();
        const dc = this.getDataItemAndColumnInfo(selection.range.row1, selection.range.column1);

        if (dc) {
          this.customAutoCompleteEditor.setInitialValue(dc.dataItem, dc.columnInfo.fieldName);
        }
      }
    }
    else if (this.customEditorIsActive) {
      this.customEditEnded(this._customEditorRow, this._customEditorCol);
    }
  }

  ngOnInit() {
    this.columnCommandExecuter = new SpreadsheetColumnCommandExecuter(this.viewState, /*this.modalAdapters,*/ this.translation);
    if (this.commandRouter) {
      this.commandRouter.addCommandExecuter(this.columnCommandExecuter);
    }

    this.viewState.showInsertColumnModal = this.showInsertColumnModal.bind(this);
    this.viewState.showColumnLabelModal = (columnIndex: number) => this.editColumnLabel(columnIndex);
    this.viewState.showColumnFormatModal = (columnIndex: number) => this.editColumnFormat(columnIndex);

    this.gridTextInputLogic = new TextInputLogic();

    if (!this.clipboard.browserClipboard.canReadText) {
      this.handleClipboard();
    }
  }

  ngAfterViewInit() {
    this.userAppSettingManager
    .getSettings()
    .pipe(take(1))
    .subscribe((userDataModelValue) => {
      this.gridSettings = userDataModelValue?.gridSettings;
      if (this.gridSettings && this.gridSettings?.gridOptions) {
        this.initializeGrid();

        if (this.gridWrapper)
          this.gridWrapper.grid = this.flexGrid;

        this.setGridOptions(this.gridSettings.gridOptions);
        if (this.flexGrid?.rows)
          this.flexGrid.rows.defaultSize = 23;
      }
    });
  }

  handleClipboard() {
    let appDataValue = (this.userAppData.value ?? {}) as UserDataModelValue;    
    this.bannerSub = this.bannerService.messageRead.subscribe(() => this.showClipboardModal());
    
    if (!appDataValue.application?.dontAskClipboardFireFox)
      this.bannerService.showMessage('spreadsheet', this.translation.translate('spreadsheet.banner.message'), this.translation.translate('spreadsheet.banner.buttonText'));
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.unsubscribe.next();
    this.unsubscribe.complete();

    if (this.bannerSub) {
      this.bannerSub.unsubscribe();
      this.bannerSub = undefined;
    }
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  onMouseEnterColumnHeader(columnIndex: number) {
    this.hoveringColumnIndex = columnIndex;
  }

  onMouseLeaveColumnHeader(columnIndex: number) {
    this.hoveringColumnIndex = undefined;
  }

  isHoveringOverColumnHeader(columnIndex: number): boolean {
    return columnIndex === this.hoveringColumnIndex;
  }

  menuDropStateChanged(event: Event) {
    this.menuDropStateChange.emit(this.viewState.getSelection());
    this.updateMenuForSelection();
  }

  // Context menu
  menuInit(sender: ContextMenu) {
    this.menu.initialize(sender);
    sender.addEventListener(sender.listBox.hostElement, 'keydown', (e: KeyboardEvent) => {
      if (e.key === KeyboardEventKey.Space) {
        this.menuItemSelected.emit(sender);
        sender.hide();
      }
    });
    // MEPTW-4562 - Menu items not needed in RT
    if (!this.moreMenuVisible) {
        this.menu.menuItems.clear();
    }
  }

  menuItemClicked(sender: ContextMenu) {
    // if (this.menu.itemClicked(sender)) {
      //   this.commandExecuted.emit();
      // }
      this.menuItemSelected.emit(sender);
  }

  get menuItems(): ContextMenuCommand[] {
      return this.menu.items;
  }

  hideContextMenu(){
    this.menu.hideMenu();
  }

  updateMenuForSelection(selection?: ViewSelection, clipboard?: SpreadsheetClipboard) {//}, entryOnBrowser: string) {
    let cmdName: string;

    if ( ! selection)
      selection = this.viewState.getSelection();

    if ( ! clipboard)
      clipboard = this.clipboard;

    // Reset
    ['Cut', 'Copy', 'Paste'].forEach(key => {
      cmdName = 'spreadsheetRowCell.Clipboard' + key;
      const label = ToolbarHelper.commandToLabel(this.translation, cmdName);
      this.updateMenuLabel(cmdName, label);
    });

    if (!selection) 
      return;

    // Update
    ['Cut', 'Copy'].forEach(key => {
      cmdName = 'spreadsheetRowCell.Clipboard' + key;
      if (selection.isSingleCell || selection.isBlockSelection) {
        const label = ToolbarHelper.commandToLabel(this.translation, cmdName, (selection.isSingleCell ? "Cell" : "Cells"));
        this.updateMenuLabel(cmdName, label);
      }
      else if (selection.isRowSelection) {
        const label = ToolbarHelper.commandToLabel(this.translation, cmdName, (selection.isSingleRowSelection ? "Row" : "Rows"));
        this.updateMenuLabel(cmdName, label);
      }
    });

    cmdName = 'spreadsheetRowCell.ClipboardPaste';

    if (clipboard.containsRowData) {
        const label = ToolbarHelper.commandToLabel(this.translation, cmdName, (clipboard.rowEntries.length <= 1 ? "Row" : "Rows"));
        this.updateMenuLabel(cmdName, label);
    } else if (clipboard.containsCellData || clipboard.containsRawText) {
      const label = ToolbarHelper.commandToLabel(this.translation, cmdName, "Cell");
      this.updateMenuLabel(cmdName, label);
    }
  }

  updateMenuLabel(cmdName: string, label: string) {
    let items = this.menuItems.filter(mi => mi.name === cmdName);
    if (items.length > 0) {
        items.forEach(item => {
          item.caption = label;
        });
    }
  }

  onMoreClicked(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.flexGrid.hostElement.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: false,
        view: window,
        button: 2,
        buttons: 0,
        clientX: event.x,
        clientY: event.y
      })
    );
  }

  initializeGrid() {
    this.gridWrapper = new FlexGridUpdatableWrapper(this.flexGrid, this.viewState);
    this.viewState.initialize(this.gridWrapper);
    this.menu.setupGrid(this.gridWrapper);
    window.addEventListener('resize', () => this.gridWrapper.resetNumberOfPaddingRows());
    this.refreshGrid.emit();

    //fix for autoSizeRows event not working while refreshing the page.
    //if we get a better solution we can change this.
    //setTimeout(() => {
      // autoSizeRows is costly and may freeze flexGrid for quite a while
      // Moreover, all row heights are 38px for now, and will be shorter in the future
      // this.flexGrid.autoSizeRows(0, this.flexGrid.rows.length, false);
    //}, 2000);
  }

  createDroplistSourceColumnInfo(ci: ColumnInfo): { id: string, name: string}[] {
    let source: { id: string, name: string}[] = [];

    if (ci.valueToTextMap) {
        ci.valueToTextMap.forEach(vtt => {
            source.push ({ id: vtt.value.toString(), name: vtt.text});
        });
    }
    return source;
  }

  initializeBooleanComboBoxData() {
    this.trueText = FormatParse.getYesText();
    this.falseText = FormatParse.getNoText();
    this.booleanComboBoxSource =  [
      { id: false.toString(), name: this.falseText},
      { id: true.toString(), name: this.trueText}
    ];
  }

  // Public for UT
  languageChanged() {
    //MEPTW-1781 -added to refresh the grid whenever the language gets changed
    // getEstimateData below is overkill and causing problems
    // No need to call below since it skips null est
    //this.transition.setupFieldInfos(this.estimate);//this.getEstimateData();
    // At this time, TWINE views are created w/ fewer columns since cost types aren't loaded
    //this.initialize();
    this.initializeMenuItems();
    this.initializeBooleanComboBoxData();
  }

  //the below set of lines are called in two places, so created a method instead of repeating the code.
  initializeMenuItems() {
    this.createEntries();
    this.menu = new TwineContextMenu(this.commandRouter, this.commandInfo);
    this.menu.createItems();
  }

  private createEntries() {
    this.commandInfo.entries = [
        {
            commandName: SpreadsheetColumnCommandNames.EditColumnFormat,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.EditColumnFormat),
            buttonLabel: "",//this.translation.translate('commands.labels.editColumnFormat'),
            tooltip: ""//this.translation.translate('commands.labels.editColumnFormat')
        },
        {
            commandName: SpreadsheetColumnCommandNames.EditColumnLabel,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.EditColumnLabel),
            buttonLabel: "",//this.translation.translate('commands.labels.editColumnLabel'),
            tooltip: ""//this.translation.translate('commands.labels.editColumnLabel')
        },
        {
            commandName: SpreadsheetColumnCommandNames.InsertColumnLeft,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.InsertColumnLeft),
            buttonLabel: "",//this.translation.translate('commands.labels.insertColumnLeft'),
            tooltip: ""//this.translation.translate('commands.labels.insertColumnLeft')
        },
        {
            commandName: SpreadsheetColumnCommandNames.InsertColumnRight,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.InsertColumnRight),
            buttonLabel: "",//this.translation.translate('commands.labels.insertColumnRight'),
            tooltip: ""//this.translation.translate('commands.labels.insertColumnRight')
        },
        {
            commandName: SpreadsheetColumnCommandNames.HideColumn,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.HideColumn),
            buttonLabel: "",//this.translation.translate('commands.labels.hideColumn'),
            tooltip: ""//this.translation.translate('commands.labels.hideColumn')
        },
        {
            commandName: SpreadsheetColumnCommandNames.RemoveColumn,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.RemoveColumn),
            buttonLabel: "",//this.translation.translate('commands.labels.removeColumn'),
            tooltip: ""//this.translation.translate('commands.labels.removeColumn')
        },
        {
            commandName: SpreadsheetColumnCommandNames.UnhideColumnLeft,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.UnhideColumnLeft),
            buttonLabel: "",//this.translation.translate('commands.labels.unhideColumnLeft'),
            tooltip: ""//this.translation.translate('commands.labels.unhideColumnLeft')
        },
        {
          commandName: SpreadsheetColumnCommandNames.SetFrozenColumn,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.SetFrozenColumn),
          buttonLabel: "",//this.translation.translate('commands.labels.SetFrozenColumn'),
          tooltip: ""//this.translation.translate('commands.labels.SetFrozenColumn')
        },
        {
          commandName: SpreadsheetColumnCommandNames.ClearFrozenColumn,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetColumnCommandNames.ClearFrozenColumn),
          buttonLabel: "",//this.translation.translate('commands.labels.ClearFrozenColumn'),
          tooltip: ""//this.translation.translate('commands.labels.ClearFrozenColumn')
        },
        {
            commandName: SpreadsheetRowCellCommandNames.ClipboardCopy,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ClipboardCopy),
            buttonLabel: "",//this.translation.translate('commands.labels.clipboardCopy'),
            tooltip: "",//this.translation.translate('commands.labels.clipboardCopy')
        },
        {
          commandName: SpreadsheetRowCellCommandNames.ClipboardCut,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ClipboardCut),
          buttonLabel: "",//this.translation.translate('commands.labels.clipboardCut'),
          tooltip: "",//this.translation.translate('commands.labels.clipboardCut')
      },
        {
            commandName: SpreadsheetRowCellCommandNames.ClipboardPaste,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ClipboardPaste),
            buttonLabel: "",//this.translation.translate('commands.labels.clipboardPaste'),
            tooltip: "",//this.translation.translate('commands.labels.clipboardPaste')
        },
        {
            commandName: SpreadsheetRowCellCommandNames.Delete,
            menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.Delete),
            buttonLabel: "",//this.translation.translate('commands.labels.delete'),
            tooltip: "",//this.translation.translate('commands.labels.delete')
        },
        {
          commandName: SpreadsheetRowCellCommandNames.AddNew,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.AddNew),
          buttonLabel: "",
          tooltip: "",
        },        
        {
          commandName: SpreadsheetRowCellCommandNames.ClipboardPasteInsert,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ClipboardPasteInsert),
          buttonLabel: "",//this.translation.translate('commands.labels.clipboardPasteInsert'),
          tooltip: "",//this.translation.translate('commands.labels.clipboardPasteInsert')
        },
        {
          commandName: SpreadsheetRowCellCommandNames.Filldown,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.Filldown),
          buttonLabel: "",//this.translation.translate('commands.labels.fillDown'),
          tooltip: "",//this.translation.translate('commands.labels.fillDown')
        },
        {
          commandName: SpreadsheetRowCellCommandNames.ModifyCells,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ModifyCells),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: SpreadsheetRowCellCommandNames.CombineLikeItems,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.CombineLikeItems),
          buttonLabel: "",
          tooltip: "",
        },                
        {
          commandName: EstimateItemCommandNames.EstimateItemExplorer,
          menuLabel: this.translation.translate("commands.labels." + EstimateItemCommandNames.EstimateItemExplorer),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: SpreadsheetRowCellCommandNames.ExpandAllRows,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ExpandAllRows),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: SpreadsheetRowCellCommandNames.CollapseAllRows,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.CollapseAllRows),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: SpreadsheetRowCellCommandNames.ExpandRow,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.ExpandRow),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: SpreadsheetRowCellCommandNames.CollapseRow,
          menuLabel: this.translation.translate("commands.labels." + SpreadsheetRowCellCommandNames.CollapseRow),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: EstimateItemCommandNames.RepriceEstimateItem,
          menuLabel: this.translation.translate("commands.labels." + EstimateItemCommandNames.RepriceEstimateItem),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: EstimateItemCommandNames.RepriceCostLibraryItem,
          menuLabel: this.translation.translate("commands.labels." + EstimateItemCommandNames.RepriceCostLibraryItem),
          buttonLabel: "",
          tooltip: "",
        },
        {
          commandName: EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements,
          menuLabel: this.translation.translate("commands.labels." + EstimateItemCommandNames.UpdateEstimateItemsFromLinkedMeasurements),
          buttonLabel: "",
          tooltip: "",
        }
    ];

    this.commandInfo.entries.forEach(e => {
        const label = e.menuLabel; // if we ever have hotkey indicators in menus, remove here
        if (!e.buttonLabel)
          e.buttonLabel = label;
        /* TODO: Uncomment if needed
        else if (!e.tooltip)
          e.tooltip = label;*/
    });
  }

  get selectionMode(): SelectionMode {
    return SelectionMode.MultiRange;
  }

  get keyActionTab(): KeyAction {
    return KeyAction.MoveAcross;
  }


  // Key event handler; move it out when the right place is ready
  onKeyUpGrid(event: KeyboardEvent) {
    const rowColumnIndexes = this.getSelectedSingleCellIndexes();
    const rowIndex = rowColumnIndexes.rowIndex;
    const columnIndex = rowColumnIndexes.columnIndex;
    const twCol = this.viewState.getColumnAtIndex(columnIndex);

    if ((twCol && this.columnUsesCustomEditor(twCol)) && !event.ctrlKey && !event.shiftKey)
    {
      if ( ! this.customEditorIsActive && event.key === KeyboardEventKey.Space) {
        //this is to stop the flexgrid from scrolling down when the space bar is pressed on a units or formula cell
        event.stopPropagation();
        event.preventDefault();
      }

      if (this.customEditorIsActive && (event.key === KeyboardEventKey.ArrowDown || event.key === KeyboardEventKey.ArrowUp)) {
        //this is to stop the flexgrid from scrolling down when the up or down arrow key is pressed on the units or formula cell dropdown lists
        event.stopPropagation();
        event.preventDefault();
      }
    }

    if (this.isAutoCompleteEditor(twCol) && ! this.customEditorIsActive || this.isBooleanEditor(twCol)) {
      if (event.key === KeyboardEventKey.F2) {
        // this is handled by this.viewState.fieldChangeAllowed()
        //if (this.isAssemblyRowFormulaCell(twCol.fieldName, rowIndex)) {
        //  return;
        //}
        this.startEditing(rowIndex, columnIndex);
      }
    }
  }

  isAssemblyRow(rowIndex: number) {
    const row = this.flexGrid.rows[rowIndex];
    return (row instanceof ViewGroupRow);
  }

  getDataItemAndColumnInfo(rowIndex: number, columnIndex: number): { dataItem: ViewRec, columnInfo: ColumnInfo} {
    const columnInfo = this.viewState.getColumnAtIndex(columnIndex);

    if ( ! columnInfo)
      return undefined;

    const viewRec = this.getDataItemByRowIndex(rowIndex);

    return { dataItem: viewRec, columnInfo: columnInfo};
  }

  getDataItemByRowIndex(rowIndex: number): ViewRec {
    // need to figure out how to make UTs work when using this.viewState.getRowAtIndex instead of this.flexGrid.rows;
    const row = this.flexGrid.rows[rowIndex];

    if ( ! row || ViewRow.isDummyRow(row))
      return undefined;

    const viewRec = row.dataItem as ViewRec;

    if ( ! viewRec)
      return undefined;

    return viewRec;
  }

  getSelectedSingleCellColumnIndex(): number {
    const selection = this.viewState.getSelection();

    if (selection.isSingleCell)
      return selection.range.column1;

    return -1;
  }
  
  getSelectedSingleCellColumnInfo(): ColumnInfo {
    const index = this.getSelectedSingleCellColumnIndex();
    const columnInfo = this.viewState.getColumnAtIndex(index);

    return columnInfo;
  }

  getSelectedSingleCellRowIndex(): number {
    const selection = this.viewState.getSelection();

    if (selection.isSingleCell)
      return selection.range.row1;

    return -1;
  }

  getSelectedSingleCellIndexes(): { rowIndex: number, columnIndex: number } {
    const selection = this.viewState.getSelection();

    if (selection.isSingleCell)
      return { rowIndex: selection.range.row1, columnIndex: selection.range.column1 };

    return { rowIndex: -1, columnIndex: -1 };
  }

  onTextInputKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey) {
      if (event.key === 'x' || event.key === 'c') {
        const element = this.getGridTextInputElement();
        if (element) {
          const selectedText = InputUtils.getSelectedText(element);
          if (selectedText) {
            this.clipboard.clipboardRawTextEntry = selectedText;
            this.clipboardChanged.emit();
          }
        }
      }
    }
  }

  onTextInputContextMenu(event: Event): void {
    // TODO: some day implement our own context menu with cut/copy/paste/delete, but it must integrate with the TWINE clipboard
    // At the moment, the spreadsheet context menu is overriding this and the input element loses focus.
    // Would be nice to fix this.
    event.preventDefault();
  }

  onTextInputChange(): void {
    this.updateRegularCell(true);
  }

  onTextInputBlur(): void {
    // we have to detect blur because the first keypress actually activates the HTMLInput and preloads it with
    //  that character.  So a sincgle char entry will not trigger onTextInputChange()
    this.updateRegularCell();
  }

  getRowCount() {
    return this.viewState.getRowCount();
  }

  getColumnCount() {
    return this.viewState.columns.length;
  }

  // Key event handler; move it out when the right place is ready
  onKeyDownGrid(event: KeyboardEvent) {
    //console.log(`onKeyDownGrid: key=${event.key} ctrl=${event.ctrlKey} shift=${event.shiftKey} alt=${event.altKey}` )
    if (this.getRowCount() <= 0) {
      // rows is created as empty array, not undef
      return;
    }

    const columnInfo = this.getSelectedSingleCellColumnInfo();    

    //don't interfere with the text input's internal keys like cut copy paste and delete
    if (this.textEditorIsActive &&
      (event.ctrlKey && (event.key === 'x' || event.key === 'v'|| event.key === 'c' || event.key === KeyboardEventKey.Delete))) {
      return;
    }

    if (event.key === KeyboardEventKey.Control || event.key === KeyboardEventKey.Shift || event.key === KeyboardEventKey.Alt) {
      // lets ignore these upfront, twe do not repond to just a Ctrl key etc pushed
    } else if (event.ctrlKey && ! event.altKey && ! event.shiftKey) {
      if (event.key === KeyboardEventKey.End) {
        const rowCount = this.getRowCount();
        const columnCount = this.getColumnCount();
        this.viewState.setSelectionToCell(rowCount - 1 , columnCount - 1);
      } else if (event.key === KeyboardEventKey.Home) {
        this.viewState.setSelectionToCell(0, 0);
      }
      this.commandKeyPressed.emit(event);
    } else {
      switch (event.key) {
        case KeyboardEventKey.Escape: {
          if ( ! columnInfo) {
            return;
          }
          if (this.isBooleanEditor(columnInfo) || this.isAutoCompleteEditor(columnInfo) || this.isUnitEditor(columnInfo)) {
            this.customEditEnded(this._customEditorRow, this._customEditorCol);
          }
          else if (this.textEditorIsActive) {
            this.customEditEnded(this._textEditorRow, this._textEditorCol);
          }
        
          break; 
        }
        
        case KeyboardEventKey.Delete:
          this.commandKeyPressed.emit(event);
          break;

        case KeyboardEventKey.F3:
          event.preventDefault();
          this.commandKeyPressed.emit(event);
          break;
  
        case KeyboardEventKey.Tab: {
          if (this.textEditorIsActive) {
            this.updateRegularCell();
            this.moveSelectedCellBy(0, event.shiftKey ? -1 : 1);
          }
          else if (this.customEditorIsActive) {
            this.customEditEnded(this._customEditorRow, this._customEditorCol);
            this.moveSelectedCellBy(0, event.shiftKey ? -1 : 1);
          }
          let rowIndex = this.getSelectedSingleCellRowIndex();
          const columnIndex = this.getSelectedSingleCellColumnIndex();
          this.actionKeyPressed.emit({event: event, rowIndex: rowIndex, columnIndex: columnIndex});
          }
          break;

        case KeyboardEventKey.ArrowUp: 
        case KeyboardEventKey.ArrowDown:{
          if ( ! columnInfo) {
            return;
          }
          if ((this.columnUsesCustomEditor(columnInfo)) && this.customEditorIsActive) {
            event.stopPropagation();
            event.preventDefault();
          }
          else if (this.textEditorIsActive) {
            event.stopPropagation();
            event.preventDefault();

            this.updateRegularCell();
            this.moveSelectedCellBy(event.key == KeyboardEventKey.ArrowUp ? -1 : 1, 0);
          }
          let rowIndex = this.getSelectedSingleCellRowIndex();
          const columnIndex = this.getSelectedSingleCellColumnIndex();
          this.actionKeyPressed.emit({event: event, rowIndex: rowIndex, columnIndex: columnIndex});
        }
        break;
        case KeyboardEventKey.ArrowLeft:{
          let rowIndex = this.getSelectedSingleCellRowIndex();
          const columnIndex = this.getSelectedSingleCellColumnIndex();
          this.actionKeyPressed.emit({event: event, rowIndex: rowIndex, columnIndex: columnIndex});
        }
        break;
        case KeyboardEventKey.ArrowRight:{
          let rowIndex = this.getSelectedSingleCellRowIndex();
          const columnIndex = this.getSelectedSingleCellColumnIndex();
          this.actionKeyPressed.emit({event: event, rowIndex: rowIndex, columnIndex: columnIndex});
        }
        break
        case KeyboardEventKey.Enter: {
          //const isNumericKeypad = (event.location === KeyboardEvent.DOM_KEY_LOCATION_NUMPAD);

          if (this._textEditorCol !== -1 && this._textEditorRow !== -1) {
            if (this.updateRegularCell(true)) {
              //move selection down
              this.moveSelectedCellBy(1, 0);
            }
          }
          else if (this.customEditorIsActive) {
            this.customEditEnded(this._customEditorRow, this._customEditorCol);
            this.moveSelectedCellBy(1, 0);
          }

          // added below case for bugfix/MEPTW-1949, numeric enter key should invoke the edit mode.
          //  is no standard way to detect numeric pad Enter
          //case KeyboardEventKey.NumpadEnter:
            // Commented this out since it was invoking edit on the unit cell BELOW the current cell selection.
            // if (
            //   !this.flexGrid.activeEditor &&
            //   this.flexGrid.selection.row == this.flexGrid.selection.row2 &&
            //   this.flexGrid.selection.col == this.flexGrid.selection.col2
            // ) {
            //   event.stopPropagation();
            //   event.preventDefault();
            //   this.startEditing(this.flexGrid.selection.row, this.flexGrid.selection.col);
            // }
            const rowIndex = this.getSelectedSingleCellRowIndex();
            const columnIndex = this.getSelectedSingleCellColumnIndex();
            this.actionKeyPressed.emit({event: event, rowIndex: rowIndex, columnIndex: columnIndex});
          }
          break;

        default:
          if (this.textEditorIsActive || this.customEditorIsActive) {
            break;
          }

          if ( ! columnInfo) {
            return;
          }

          const isSpace = event.key === KeyboardEventKey.Space;
          const isF2 = event.key === KeyboardEventKey.F2;
          const rowIndex = this.getSelectedSingleCellRowIndex();
          const columnIndex = this.getSelectedSingleCellColumnIndex();
          const dataItem = this.getDataItemByRowIndex(rowIndex);

          if (isSpace) {
            event.stopPropagation();
            event.preventDefault();
          }

          if (this.isChoosable && this.isChoosable(dataItem, columnInfo.fieldName).isChoosableColumn) {
            if (isF2) {
              this.cellDblClicked.emit({event: undefined, rowIndex: rowIndex, columnIndex: columnIndex});
            } else if ( ! this.isAutoCompleteEditor(columnInfo)) {
              break;
            }
          }

          if (this.isAutoCompleteEditor(columnInfo) && isF2) {
            //this case is already handled in onKeyUpGrid
            break;
          }

          const key = isF2 ? undefined : event.key;
          if (this.isBooleanEditor(columnInfo)) {
            if (isSpace)
              this.startEditing(rowIndex, columnIndex);
          } else if ((!key || key.length === 1 || key === "")) {
            this.startEditing(rowIndex, columnIndex, key);
          }
          break;
      }
    }
  }

  get textEditBackgroundColor(): string {
    return "white";
  }

  isDataRow(row: Row) {
    if (row instanceof ViewRow) {
        return ViewRow.isDataItemRow(row);
    }
    return row instanceof ViewGroupRow || row instanceof ViewGroupEndRow;
  }

  private moveSelectedCellBy(rowIncr: number, columnIncr: number) {
    const selection = this.viewState.getSelection();
    let row = selection.range.row1;
    let column = selection.range.column1;
    let rowCount = this.getRowCount();
    let columnCount = this.getColumnCount();
    const doWrapAround = true;

    const newRowColumn = ViewSelection.moveSelectedCellBy(row, column, rowIncr, columnIncr, rowCount, columnCount, doWrapAround);
    this.gridWrapper.setSelectionToCell(newRowColumn.row, newRowColumn.column);
  }

  get gridColumns(): ColumnInfo[] {
    const columns = this.viewState? this.viewState.getColumns() : [];
    return columns;
  }

  getFormattedGridFooterText(row: { dataItem: object }, column: ColumnInfo) {
    return this.viewState ?
      this.viewState.getFormattedGridFooterText(
        row,
        column
      )
      : undefined;
  }

  getFormattedGridText(row: { dataItem: object }, column: ColumnInfo) {
    return this.viewState.getFormattedGridText(row, column);
  }

  getRowHeaderText(row: ViewRow | ViewGroupRow) {
    return this.viewState.getRowHeaderText(row);
  }
  getRowHeaderIcon(row: ViewRow | ViewGroupRow) {
    return this.viewState.getRowHeaderIcon(row);
  }

  autoCompleteCellTextColor(rowIndex: number, colIndex: number) {
    const isAssembly = this.isAssemblyRow(rowIndex);
    let showGrey = false;
    if (isAssembly) {
      const dc = this.getDataItemAndColumnInfo(rowIndex, colIndex);

      showGrey = ! dc || ! this.viewState.fieldChangeAllowed(dc.dataItem, dc.columnInfo.fieldName, ChangeMethod.CellEdit);
    }

    return showGrey ? "lightgray" : "";
  }

  private isInRange(value: number, start: number, end: number) {
    if (start <= end)
      return value >= start && value <= end;
    
    return value >= end && value <= start;
  }

  columnHeaderBackgroundColor(columnIndex: number): string {
    const selection = this.viewState.getSelection();
    if (selection.isRowSelection)
      return this.headerHighlightBackgroundColor;
    
    if (selection.ranges.some((range) => this.isInRange(columnIndex, range.column1, range.column2)))
      return selection.isColumnSelection ? this.headerSelectionBackgroundColor : this.headerHighlightBackgroundColor;

    return this.headerNormalBackgroundColor;
  }

  rowHeaderBackgroundColor(rowIndex: number): string {
    const selection = this.viewState.getSelection();

    if (selection.isColumnSelection)
      return this.headerHighlightBackgroundColor;

    if (selection.ranges.some((range) => this.isInRange(rowIndex, range.row1, range.row2)))
      return selection.isRowSelection ?  this.headerSelectionBackgroundColor : this.headerHighlightBackgroundColor;

    return this.headerNormalBackgroundColor;
  }

  // trying to move complex logic out of the HTML and put some better error checking in
  columnToLeftIsHidden(which: number | ColumnInfo): boolean {
    return this.viewState.columnToLeftIsHidden(which);
  }

  columnIsLastVisible(columnIndex: number) {
    //find the last visible column
    let lastVisible = 0;
    let index = 0;
    this.gridColumns.forEach(column => {
      if (column && !column.hidden) {
        lastVisible = index;
      }
      ++index;
    });

    if (columnIndex === lastVisible) return true;

    return false;
  }

  // trying to move complex logic out of the HTML and put some better error checking in
  columnToRightIsHidden(which: number | ColumnInfo): boolean {
    return this.viewState.columnToRightIsHidden(which);
  }

  unhideColumnLeft(columnIndex: number): number {
    return this.viewState.getViewStateColumns().unhideColumnToTheLeft(columnIndex);
  }

  unhideColumnRight(columnIndex: number): number {
    return this.viewState.getViewStateColumns().unhideColumnToTheRight(columnIndex);
  }

  clickCell(event: MouseEvent, cell: {row: ViewRow, col: ViewColumn}) {
    const selection = this.viewState.getSelection();

    this.cellClicked.emit({ event: event, rowIndex: cell.row.index, columnIndex: cell.col.index });

    if (
      selection.isSingleCell &&
      selection.range.row1 === cell.row.index &&
      selection.range.column1 === cell.col.index
    ) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  dblClickCell(event: MouseEvent, cell:  {row: ViewRow, col: ViewColumn}) {
    const rowIndex = cell?.row?.index ?? 0;
    const colIndex = cell?.col?.index ?? 0;
    const dc = this.getDataItemAndColumnInfo(rowIndex, colIndex);

    if (! dc)
      return;

    const twCol = dc.columnInfo;

    if (twCol && this.isChoosable && (this.isChoosable(dc.dataItem, twCol.fieldName).isChoosableColumn)) {
      this.cellDblClicked.emit({ event: event, rowIndex: rowIndex, columnIndex: colIndex});
    } else if (twCol && this.isAutoCompleteEditor(twCol)) {
        this.startEditing(rowIndex, colIndex);
    } else if (twCol && this.isBooleanEditor(twCol)) {
        this.startEditing(rowIndex, colIndex);
    } else {
        this.startEditing(rowIndex, colIndex, "");
    }
  }

  rowHeaderWasClicked(event: MouseEvent, row: ViewGroupRow | ViewRow) {
    if (row instanceof ViewGroupRow) {
      row.toggleCollapsed();
      this.gridWrapper.resetPaddingRowOnToggleCollapse(row);
    }

    this.notifySelectionChanged();
  }

  rowHeaderWasDblClicked(event: MouseEvent, row: ViewGroupRow | ViewRow) {
    if (ViewRow.isNormalRow(row)) {
      this.rowHeaderDblClicked.emit({ event: event, rowIndex: row.index });
    }
  }

  columnHeaderWasDblClicked(columnIndex: number) {
    this.editColumnLabel(columnIndex)
  }

  columnHeaderWasClicked(event: MouseEvent, columnIndex: number) {
    this.gridWrapper.columnClicked(columnIndex, event.shiftKey, event.ctrlKey);
  }

  //this is used to enable/disable estimate toolbar buttons
  notifySelectionChanged() {
    setTimeout(() => {
      this.gridSelectionChanged.emit();
    },1 );
  }

  queryRefresh(): boolean {
    return this.commandRouter.query(SpreadsheetRowCellCommandNames.Refresh);
  }

  refresh() {
    if (this.queryRefresh()) 
      this.commandRouter.execute(SpreadsheetRowCellCommandNames.Refresh);
  }

  showInsertColumnModal() {
    this.insertColumn.init();
    this.insertColumnModal.show();
    const elem = this.getGridTextInputElement();
    if (elem)
      elem.focus();
  }

  get insertColumnModalStyle(): { [key: string]: string } {
    const style = { width: '600px', left: 'calc(50% - 300px)' };
    return style;
  }

  //To disable the context menu on right clicking the hiden column blue bar
  contextMenu(event: MouseEvent) {
    const ht = this.flexGrid.hitTest(event);
    if (ht.panel) {
      event.preventDefault(); 
      event.stopPropagation();
    }
  }

  // Custom Editors
  columnUsesCustomEditor(column: ColumnInfo): boolean {
    return (this.unitComboEnabled && this.isUnitEditor(column)) ||
           (this.isAutoCompleteEditor(column))  || (this.isBooleanEditor(column) || this.isCustomDroplistEditor(column));
  }

  isUnitEditor(column: ColumnInfo): boolean {
    return column && column.dataEntryMode === DataEntryMode.UnitAutoComplete;
  }

  isAutoCompleteEditor(column: ColumnInfo): boolean {
    return column && column.dataEntryMode === DataEntryMode.AutoComplete;
  }

  isBooleanEditor(column: ColumnInfo): boolean {
    return column && column.dataType === DataType.Boolean && column.dataEntryMode === DataEntryMode.ComboBox;
  }

  isCustomDroplistEditor(column: ColumnInfo): boolean {
    return column && column.valueToTextMap && column.dataEntryMode === DataEntryMode.ComboBox;
  }

  private get unitComboEnabled(): boolean {
    return this.customUnitEditor != undefined;
  }

  formatItem(e: FormatItemEventArgs) {
      e.cell.style.padding = "0px";

    if (this.unitComboEnabled && e.panel.cellType === CellType.Cell) {
      const twCol = this.viewState.getColumnAtIndex(e.col);

      if (twCol && (this.isUnitEditor(twCol) || this.isAutoCompleteEditor(twCol)) || this.isBooleanEditor(twCol) || this.isCustomDroplistEditor(twCol)) {
        e.cell.style.overflow = "visible";
      }
    }
  }

  selectionChanging(event: CellRangeEventArgs) {
    if (this.customEditorIsActive) {
      if (this.customUnitEditor && this.customUnitEditor.showingDropdown) {
        // Keep dropdown open by canceling the event when scrolling the dropdown
        event.cancel = true;
      } else {
        this.customEditEnded(this._customEditorRow, this._customEditorCol);
      }
    }
  }

  selectionChanged(event: CellRangeEventArgs) {
    this._textEditorCol = -1;
    this._textEditorRow = -1;
    this.gridSelectionChanged.emit();
  }

  notCustomEditing(row: number, col: number): boolean {
    return row !== this._customEditorRow || col !== this._customEditorCol;
  }

  textEditing(row: number, col: number): boolean {
    return row === this._textEditorRow && col === this._textEditorCol;
  }

  unitEditEnded(event: {dataItem: {id: string}, fieldName: string, value: string, method: ChangeMethod, rectypeId: string}, row: number, col: number) {
    this.viewState.applyUserChange(event.dataItem, event.fieldName, event.value, event.method, event.rectypeId);
    this.customEditEnded(row, col);
  }

  customEditEnded(row: number, col: number) {
    const cell = this.flexGrid.cells.getCellElement(row, col);
    if (cell) {
      setTimeout(() => {
        //this.flexGrid.hostElement.focus();
        //this is to ensure the grid has keyboard focus after closing a custom editor
        cell.focus();
      }, 1);
      this.viewState.invalidateGrid(false);
    }

    this.textEditInvalidEntry = false;

    this._customEditorRow = -1;
    this._customEditorCol = -1;
    this._textEditorRow = -1;
    this._textEditorCol = -1;
  }

  onUnitDropdownChanged(show: boolean) {
    if (!show && this.customEditorIsActive) {
      this.customEditEnded(this._customEditorRow, this._customEditorCol);
    }
  }

  private setCustomEditor(row: number, col: number) {
    this._customEditorRow = row;
    this._customEditorCol = col;

    const cell = this.flexGrid.cells.getCellElement(row, col);
    if (cell) {
      cell.style.padding = "0";
      // TODO: Overwrite selected cell bg?
      //cell.style.backgroundColor = "white";
    }
  }

  initCustomEditor(elem: HTMLElement, shouldClick: boolean) {
    if (elem) {
      elem.focus();
      if (shouldClick)
        elem.click();
    }
  }

  initTextEditor(elem: HTMLInputElement, align: string, text: string) {
    if (elem) {
      elem.focus();
      elem.click();
      elem.style.textAlign = align;
      elem.value = text;
    }
  }

  private startEditing(row: number, col: number, key?: string) {
    const dc = this.getDataItemAndColumnInfo(row, col);
    if ( ! dc)
      return;

    const twCol = dc.columnInfo;//this.viewState.getColumnAtIndex(col);
    if (twCol.readOnly || twCol.locked) {
      return;
    }

    const viewRec = dc.dataItem;//this.flexGrid.rows[row].dataItem as ViewRec;
    const editable = this.viewState.fieldChangeAllowed(viewRec, twCol.fieldName, ChangeMethod.CellEdit);

    if ( ! editable)
      return;

    let text = key;

    const indexes = this.getSelectedSingleCellIndexes();
    const columIndex = indexes.columnIndex;
    const rowIndex = indexes.rowIndex;
    if (rowIndex >= 0 && columIndex >= 0) {
      if (!key || key == KeyboardEventKey.F2) {
        //const column = this.viewState.getColumns()[col];
        text = this.viewState.getViewStateCellEdit().getGridEditText(viewRec, twCol, true);
      }
    }

    if (twCol && this.isUnitEditor(twCol)) {
      this.setCustomEditor(row, col);
      setTimeout(() => {
        // Also click it so that pressing DownArrow won't lose focus from unit-editor
        let input = document.getElementById('unit-comboInput') as HTMLInputElement;
        this.initCustomEditor(input, true);
        this._textEditorRow = row;
        this._textEditorCol = col;
        if (input)
          input.value = text;
      }, 1);
    }
    else if (twCol && this.isAutoCompleteEditor(twCol)) {
      if (this.customAutoCompleteEditor)
        this.customAutoCompleteEditor.reloadSuggestions(viewRec, twCol.fieldName);

      this.setCustomEditor(row, col);

      setTimeout(() => {
        let input = document.getElementById("autocomplete") as HTMLInputElement;
        if ( ! input)
          input= document.getElementById("autocompleteInput") as HTMLInputElement;

        this.initCustomEditor(input, false);

        input.value = text;
      }, 1);
    }
    else if (twCol && this.isBooleanEditor(twCol)) {
      this.setCustomEditor(row, col);
      setTimeout(() => {
        const element = document.getElementById('boolean-comboButton');
        this.initCustomEditor(element, true);
      }, 1);
    }
    else if (twCol && this.isCustomDroplistEditor(twCol)) {
      this.customDroplistSource = this.createDroplistSourceColumnInfo(twCol);
      this.setCustomEditor(row, col);
      setTimeout(() => {
        this.initCustomEditor(document.getElementById('boolean-comboInput'), true);
      }, 1);
    }
    else {
      this._textEditorRow = row;
      this._textEditorCol = col;
      this.textEditInvalidEntry = false;

      setTimeout(() => this.initTextEditor(document.getElementById('theGridTextInput') as HTMLInputElement, twCol.align, text), 1);
    }
  }

  // Print
  get printModalStyle(): { [key: string]: string } {
    return { width: '400px', left: 'calc(50% - 200px)', height: '260px', top: 'calc(50% - 90px)' };
  }

  print(name: string, functors: IPrintExportFunctors) {
    this.printName = name;
    this.printFunctors = functors;

    if (this.printOption && this.printModal) {
        this.printModal.show();
    }

    const elem = document.getElementById('print-okButton');
    if (elem) 
      elem.focus();
  }

  onPrintClose(event: PrintOptions) {
    if (event != undefined) {
      this.helper.printOptions = event;

      this.helper.print(this.printName, this.printFunctors);
    }
    this.printModal.hide();
    this.printName = undefined;
    this.printFunctors = undefined;
  }

  // FF clipboard instruction
  showClipboardModal() {
    this.clipboardModal.show();
  }

  get clipboardModalStyle(): { [key: string]: string } {
    return { width: '500px', left: 'calc(50% - 250px)', height: '430px', top: 'calc(50% - 215px)' };
  }

  onClipboardClose(value: boolean) {
    this.clipboardModal.hide();
    if (!value) {
      if ( ! this.userAppData.value)
        this.userAppData.value = {};
      
      let appDataValue = this.userAppData.value as UserDataModelValue;    
      if ( ! appDataValue.application)
        appDataValue.application = {} as UserAppSettingsApplication;

      appDataValue.application.dontAskClipboardFireFox = true;
      if (this.stateService)
        this.stateService.saveUserSettings(this.userAppData.toDto());
    }
  }
}
