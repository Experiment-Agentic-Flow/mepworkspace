import {
  Component,
  ViewChild,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy,
  afterNextRender,
  EventEmitter,
  AfterViewChecked,
  Input,
  OnChanges,
  SimpleChanges,
  Output,
} from '@angular/core';
import { HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SelectionMode } from '@mescius/wijmo.grid';
import { Subject, Subscription } from 'rxjs';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { IsChoosable, UiCommonModule, UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { TwineSharedComponentsModule } from '@hcworkspace/ecui/shared/components';
import { FieldPath, TranslationLanguageChanged, FocusHelper, UndoRedoStack } from '@hcworkspace/ecui/utils-common';
import { DataEntryMode, DataType, ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import {
  FindCommandNames,
  FindState,
  ViewTableRowsChangedReason,
  BsComponentModalComponent,
  SnackbarService,
  SpreadsheetClipboard,
  ViewColumnInfo,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  ViewSelection,
} from '@hcworkspace/ecui/ui-common';
import {
  CommandRouter,
  KeyboardEventKey,
  ViewInfo,
  ViewOperationData,
  ViewRow,
  ViewState,
  ModalAdapter,
} from '@hcworkspace/ecui/ui-common';
import { ItemLookupTableSpreadsheetRowCellCommandExecuter } from './item-lookup-table-spreadsheetrowcell-commandexecuter';
import { ItemLookupTableViewRecManager } from './item-lookup-table-viewrec-manager';
import { UserAppSettingsItemLookupTable, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import {
  AssemblyMember,
  Item,
  BrowserListItem,
  BrowserSingleSelectData,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import {
  ContextMenu,
  ContextMenuCommand,
  FindCommandExecuter,
  SpreadsheetComponent,
  SpreadsheetRowCellCommandNames,
  ToolbarHelper,
  ToolbarItem,
} from '@hcworkspace/ecui/shared/spreadsheet/feature';
import { ItemLookupTable } from './item-lookup-table';
import { ItemLookupTableRow } from './item-lookup-table-row';
import { ItemLookupTableItemCell } from './item-lookup-table-item-cell';
import { ItemLookupTableCommands } from './item-lookup-table-commands';

@Component({
  selector: 'twineworkspace-item-lookup-table',
  templateUrl: './item-lookup-table.component.html',
  styleUrls: ['./item-lookup-table.component.scss'],
  imports: [CommonModule, TranslocoModule, UiCommonModule, TwineSharedComponentsModule, SpreadsheetComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemLookupTableComponent implements OnDestroy, OnChanges, AfterViewChecked {
  // Inputs/outputs are bound by the parent (edit-member) template, so they are public.
  @Input() costLibraryId: string;
  @Input() assemblyMember: AssemblyMember;
  @Input() variables: Variable[] = [];
  @Input() costLibraryItems: Item[] = [];

  @Output() assemblyMemberChanged = new EventEmitter();

  // The template references the #spreadsheet / #changeItemBrowserModal template
  // variables, not these properties, so the view-child handles are private.
  @ViewChild('spreadsheet') private spreadsheet: SpreadsheetComponent;
  @ViewChild('changeItemBrowserModal') private changeItemBrowserModal: BsComponentModalComponent;

  private itemLookupTable = new ItemLookupTable();
  protected showingUpdateItemBrowserDialog: boolean;
  private itemLookupTableCommands: ItemLookupTableCommands;
  private focusHelper = new FocusHelper();
  private unsubscribe = new Subject<void>();
  private selectionChangedSubscription: Subscription;
  private selectedItemChangedSubscription: Subscription;
  private changeSubject: Subscription;

  private viewRecManager: ItemLookupTableViewRecManager;
  private activeGridRow: ViewRow;
  private itemCellColumnWidth: number;
  private readonly defaultItemColumnWidth = 250;

  private setActiveTabIndex = -1;
  private backgroundColor = '#FFFFFF';

  protected selectionMode = SelectionMode.CellRange;
  protected findState: FindState;

  private modalAdapters: ModalAdapter[] = [];

  private specificationVariables: Variable[] = [];
  protected specificationVariablesSource: { id: string; name: string }[];
  protected specificationVariablesCheckedItemIds: string[] = [];

  private viewInfo: ViewInfo;
  private rateTableIsLoading = false;
  protected disabled = false;

  protected browserSingleSelectData = new BrowserSingleSelectData();

  private memberSpreadCmdExecuter: ItemLookupTableSpreadsheetRowCellCommandExecuter;

  private findCmdExecuter: FindCommandExecuter;
  private translationLanguageChanged: TranslationLanguageChanged;
  protected variablesLabel = '';
  protected variablesPlaceholder = '';
  protected chooseItemDialogLabel = '';
  private itemColumnName = '';

  // Input of menu cmd results to view-manager, which just add/delete/renames view but doesn"t select current view if these ops need to.
  private viewMenuResult: ViewOperationData;

  private undoRedoStack = new UndoRedoStack();
  private undoRedoActiveEntryChangedSubject: Subscription;

  private readonly toolbarItems = [
    new ToolbarItem('undo', 'undo', SpreadsheetRowCellCommandNames.Undo),
    new ToolbarItem('redo', 'redo', SpreadsheetRowCellCommandNames.Redo),
    new ToolbarItem('filldown', 'arrow_downward_outline', SpreadsheetRowCellCommandNames.Filldown),
    new ToolbarItem('delete', 'delete', SpreadsheetRowCellCommandNames.Delete),
    new ToolbarItem('copy', 'content_copy', SpreadsheetRowCellCommandNames.ClipboardCopy),
    new ToolbarItem('paste', 'content_paste', SpreadsheetRowCellCommandNames.ClipboardPaste),
  ];

  protected readonly toolbarHelper: ToolbarHelper;

  @HostListener('window:focus', ['$event'])
  public onFocus(event: FocusEvent): void {
    this.gridSelectionChanged();
    this.itemLookupTableCommands.spreadSheetSelectionChanged();
  }

  constructor(
    protected viewState: ViewState,
    private translation: TranslocoService,
    private readonly snackbarService: SnackbarService,
    private changeDetectionRef: ChangeDetectorRef,
    private readonly clipboard: SpreadsheetClipboard,
    private commandRouter: CommandRouter,
    private userAppSettingManager: UserAppSettingManager
  ) {
    this.loadUserSettings();
    this.toolbarHelper = new ToolbarHelper(this.translation, this.toolbarItems);

    this.viewRecManager = new ItemLookupTableViewRecManager(
      this.viewState,
      ItemLookupTableRow.typeId,
      translation,
      this.undoRedoStack
    );

    this.viewRecManager.saveChanges = () => {
      this.saveChangesToAssemblyMember();
    };

    this.viewState.viewRecManager = this.viewRecManager;

    this.findState = new FindState(this.translation);
    this.viewState.loadFindState(this.findState);

    this.undoRedoActiveEntryChangedSubject = this.undoRedoStack.activeEntryChanged.subscribe(() =>
      this.itemLookupTableCommands.refreshUndoRedoButtons()
    );

    this.findCmdExecuter = new FindCommandExecuter(this.findState);

    this.commandRouter.addCommandExecuter(this.findCmdExecuter);

    this.memberSpreadCmdExecuter = new ItemLookupTableSpreadsheetRowCellCommandExecuter(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.snackbarService,
      this.translation,
      this.userAppSettingManager
    );

    this.itemLookupTableCommands = new ItemLookupTableCommands(
      this.viewState,
      this.clipboard,
      this.undoRedoStack,
      this.toolbarHelper,
      this.commandRouter,
      // OnPush: the command helper mutates toolbar state from deferred (setTimeout)
      // callbacks, so it must mark this view for re-check when it does.
      () => this.changeDetectionRef.markForCheck()
    );

    this.commandRouter.addCommandExecuter(this.memberSpreadCmdExecuter);
    this.selectionChangedSubscription = this.viewState.selectionChanged$.subscribe(() => {
      this.gridSelectionChanged();
    });

    this.selectedItemChangedSubscription = this.viewState.selectedItemChanged$.subscribe(() => {
      this.gridSelectedItemChanged();
    });

    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.languageChanged();

    // Initialize grid-dependent state once the view has rendered. afterNextRender
    // runs outside change detection, so seeding the toolbar/selection here does not
    // trigger ExpressionChangedAfterItHasBeenChecked the way doing it in
    // ngAfterViewInit did (which is what the blanket detectChanges() was masking).
    afterNextRender(() => this.initializeGridInteractions());
  }

  calculateGridHeight(): string {
    const gridDiv = document.getElementById('gridDiv');
    const divRect = gridDiv.getBoundingClientRect();
    const clientRect = document.documentElement.getBoundingClientRect();
    const height = clientRect.bottom - divRect.top - 18;
    return height + 'px';
  }

  // Wires up the spreadsheet context menu and seeds selection-derived state.
  // Invoked from afterNextRender so it runs after the grid child exists.
  private initializeGridInteractions(): void {
    if (!this.spreadsheet) {
      return;
    }

    const keepers = [
      SpreadsheetRowCellCommandNames.Filldown,
      SpreadsheetRowCellCommandNames.Delete,
      SpreadsheetRowCellCommandNames.ClipboardCut,
      SpreadsheetRowCellCommandNames.ClipboardCopy,
      SpreadsheetRowCellCommandNames.ClipboardPaste,
    ];
    this.spreadsheet.menu.menuItemFilter = (item: ContextMenuCommand) => keepers.includes(item.name);

    this.gridSelectionChanged(true);
  }

  private translate(key: string, params?: Record<string, any>): string {
    return this.translation.translate('costLibrary.createAssembly.itemLookupTable.' + key, params);
  }

  private languageChanged() {
    this.chooseItemDialogLabel = this.translate('chooseItemToUpdateForSpecTable');
    this.variablesLabel = this.translate('variablesLabel');
    this.variablesPlaceholder = this.translate('variablesPlaceholder');
    this.itemColumnName = this.translate('itemColumnName');
    this.updateToolbarButtonTooltips(undefined);
    // Fired from the translation-change subscription, outside any template event.
    this.changeDetectionRef.markForCheck();
  }

  ngOnDestroy() {
    this.writeUserSettings();

    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.translationLanguageChanged.destroy();

    this.unsubscribeAndClearSubscriptions();
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnChanges(changes: SimpleChanges) {
    const newItemLookupTable = new ItemLookupTable();
    newItemLookupTable.loadFromAssemblyMember(this.assemblyMember, this.variables, this.costLibraryItems);

    // When we save changes to the assembly, we get some change detection back that
    // can causes unnecessary refreshing, so skip if we have same itemLookupTable data
    const changed = !this.itemLookupTable.same(newItemLookupTable);

    if (changed) {
      this.itemLookupTable = newItemLookupTable;
    }

    this.initializeColumnsFromItemLookupTable(this.itemLookupTable);
    this.initializeVariablesSourceItemLookupTable(this.itemLookupTable, this.variables);

    this.viewRecManager.viewRecParent = this.itemLookupTable;

    if (changed) {
      this.undoRedoStack.clear();
      this.onRefreshGrid();
      this.gridSelectionChanged(true);
    }
  }

  private unsubscribeAndClearSubscriptions() {
    // Make sure this code can be called twice, for Units test code coverage.
    // That is to say, every thing here needs to follow the pattern
    // of if-test, unsubscribe, clear

    if (this.selectionChangedSubscription) {
      this.selectionChangedSubscription.unsubscribe();
      this.selectionChangedSubscription = undefined;
    }

    if (this.selectedItemChangedSubscription) {
      this.selectedItemChangedSubscription.unsubscribe();
      this.selectedItemChangedSubscription = undefined;
    }

    if (this.changeSubject) {
      this.changeSubject.unsubscribe();
      this.changeSubject = undefined;
    }

    if (this.undoRedoActiveEntryChangedSubject) {
      this.undoRedoActiveEntryChangedSubject.unsubscribe();
      this.undoRedoActiveEntryChangedSubject = undefined;
    }
  }

  private gridSelectedItemChanged() {
    this.itemLookupTableCommands.spreadSheetSelectionChanged();
    this.changeDetectionRef.markForCheck();
  }

  private updateToolbarButtonTooltips(selection: ViewSelection) {
    this.toolbarHelper.updateTooltips(selection, this.clipboard, this.undoRedoStack); //, this.clipboard.entryOnBrowser);
  }

  private gridSelectionChanged(forceRefresh = false) {
    const selection = this.viewState.getSelection();
    this.updateToolbarButtonTooltips(selection);
    if (this.spreadsheet) this.spreadsheet.updateMenuForSelection(selection);

    const row = this.viewState.getActiveRow();
    const changed = row != this.activeGridRow;
    if (changed || forceRefresh) {
      this.activeGridRow = row;
      this.gridSelectedItemChanged();
    } else {
      this.itemLookupTableCommands.spreadSheetSelectionChanged();
    }
    // May be invoked from selectionChanged$, window focus or the post-render init,
    // none of which run inside a template event, so OnPush needs an explicit mark.
    this.changeDetectionRef.markForCheck();
  }

  private setFocusOnGrid() {
    const element = document.activeElement as HTMLElement;
    if (element) element.blur();

    this.viewState.setFocusOnGrid();
  }

  protected isChoosable: IsChoosable = (
    item: object,
    fieldName: string
  ): { isChoosableColumn: boolean; canOpenChooser: boolean; isReadOnly: boolean } => {
    const isItemCell = ItemLookupTableRow.isItemCellFieldName(fieldName);
    const obj = { isChoosableColumn: isItemCell, canOpenChooser: isItemCell, isReadOnly: false };

    return obj;
  };

  private createItemColumnInfo(): ViewColumnInfo {
    const fieldName = FieldPath.nameof<ItemLookupTableRow>('itemCell');
    const fieldDisplayName = this.itemColumnName;
    const itemColumnInfo = new ViewColumnInfo(
      fieldName,
      fieldDisplayName,
      DataType.Object,
      this.itemCellColumnWidth ?? this.defaultItemColumnWidth
    );
    itemColumnInfo.dataEntryMode = DataEntryMode.None;
    return itemColumnInfo;
  }

  private createVariableColumnInfo(index: number, variableName: string): ViewColumnInfo {
    const fieldName = FieldPath.nameof<ItemLookupTableRow>('variableCells') + '[' + index + ']';
    const fieldDisplayName = variableName;
    const specColumnInfo = new ViewColumnInfo(fieldName, fieldDisplayName, DataType.Object, 120);
    specColumnInfo.dataEntryMode = DataEntryMode.None;
    return specColumnInfo;
  }

  private initializeVariablesSourceItemLookupTable(itemLookupTable: ItemLookupTable, variables: Variable[]) {
    const allSpecVariables = variables.filter((variable) => variable.choices?.length > 0);
    this.specificationVariablesSource = allSpecVariables.map((variable) => {
      return { id: variable.name, name: variable.name };
    });
    this.specificationVariablesCheckedItemIds = itemLookupTable.variables.map((v) => v.name);
  }

  private initializeColumnsFromItemLookupTable(itemLookupTable: ItemLookupTable) {
    const columns: ViewColumnInfo[] = [this.createItemColumnInfo()];

    itemLookupTable.variables.forEach((variable, index) => {
      columns.push(this.createVariableColumnInfo(index, variable.name));
    });

    this.viewInfo = new ViewInfo(ItemLookupTable.typeId, 'Assembly Member Lookup Table', '', undefined, columns);

    this.viewState.setViewInfo(this.viewInfo);
    this.viewState.setFrozenColumnCount(1);
  }

  protected onSpecificationVariablesChanged() {
    const currentIds = this.itemLookupTable.variables.map((v) => v.name);
    let unCheckedIds: string[] = [];
    let checkedIds: string[] = [];

    currentIds.forEach((id) => {
      if (!this.specificationVariablesCheckedItemIds.includes(id)) {
        unCheckedIds.push(id);
      }
    });

    this.specificationVariablesCheckedItemIds.forEach((id) => {
      if (!currentIds.includes(id)) {
        checkedIds.push(id);
      }
    });

    if (!this.assemblyMember.lookupVariables) {
      this.assemblyMember.lookupVariables = [];
    }

    let changed = false;
    if (checkedIds.length) {
      // we are adding variables
      checkedIds.forEach((variableName) => {
        if (!this.assemblyMember.lookupVariables.find((name) => name == variableName)) {
          this.assemblyMember.lookupVariables.push(variableName);
          changed = true;
        }
      });

      if (changed) {
        // just build the lists again and this will copy the itemCells across the variable choice cells
        this.itemLookupTable.loadFromAssemblyMember(this.assemblyMember, this.variables, this.costLibraryItems);
      }
    } else if (unCheckedIds.length) {
      // we are removing variables
      unCheckedIds.forEach((variableName) => {
        if (this.assemblyMember.lookupVariables.find((name) => name == variableName)) {
          // variableName is sourced from itemLookupTable.variables, so the lookup always resolves
          const variable = this.itemLookupTable.variables.find((v) => v.name == variableName)!;
          this.assemblyMember.lookupVariables.remove(variableName);

          // find the table rows that use the first choice code for this variable - we'll keep those rows.  And remove cells associated with this variable
          if (variable.choices.length) {
            const newTableRows: ItemLookupTableRow[] = [];
            this.itemLookupTable.tableRows.forEach((row) => {
              const firstCellRow = row.variableCells.find(
                (cell) => cell.variableName === variableName && cell.getChoiceCode() === variable.choices[0].code
              );
              if (firstCellRow) {
                const cell = row.variableCells.find((c) => c.variableName == variableName);
                row.variableCells.remove(cell);
                newTableRows.push(row);
              }
            });

            this.itemLookupTable.tableRows = newTableRows;
          }

          // keep itemLookupTable.variables in sync with the pruned rows so the columns rebuild correctly
          this.itemLookupTable.variables.remove(variable);
          changed = true;
        }
      });

      // when no variables remain, there are no combinations - clear the rows so no orphaned itemId is kept.
      if (this.itemLookupTable.variables.length === 0) {
        this.itemLookupTable.tableRows = [];
      }
    }

    if (changed) {
      this.initializeColumnsFromItemLookupTable(this.itemLookupTable);
      this.saveChangesToAssemblyMember();

      this.onRefreshGrid();
      this.gridSelectionChanged(true);
    }
  }

  private saveChangesToAssemblyMember() {
    this.itemLookupTable.loadIntoAssemblyMember(this.assemblyMember);
    this.assemblyMemberChanged.emit();
  }

  protected onRefreshGrid() {
    this.viewState.refreshGrid(ViewTableRowsChangedReason.refresh);
  }

  protected onContextMenuItemClicked(sender: ContextMenu) {
    if (sender) {
      const command = sender.selectedItem as ContextMenuCommand;
      if (command && !command.disabled) {
        this.executeCommand(command.name);
      }
    }
  }

  private showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None
  ) {
    this.snackbarService.show('twineworkspace-estimates', messageType, message, actionType, undefined, undefined);
  }

  protected onSpreadSheetSelectionChanged() {
    this.itemLookupTableCommands.spreadSheetSelectionChanged();
  }

  protected onGridCellDblClicked(event: { event: MouseEvent; rowIndex: number; columnIndex: number }) {
    const selection = this.viewState.getSelection();
    if (selection.isSingleCell && selection.range.column1 === 0) {
      this.chooseItemForRow();
    }
  }

  protected onGridRowHeaderDblClicked(event: { event: MouseEvent; rowIndex: number }) {
    const selection = this.viewState.getSelection();
    if (selection.isSingleRowSelection) {
      this.chooseItemForRow();
    }
  }

  protected onGridClipboardChanged() {
    this.itemLookupTableCommands.spreadSheetClipboardChanged();
  }

  protected onGridCommandKeyPressed(event: KeyboardEvent) {
    this.itemLookupTableCommands.gridCommandKeyPressed(event);
  }

  protected executeCommand(cmdName: string, arg?: any): boolean {
    return this.itemLookupTableCommands.executeCommand(cmdName, arg);
  }

  private queryCommand(cmdName: string, reloadCommandState = false) {
    return this.itemLookupTableCommands.queryCommand(cmdName, reloadCommandState);
  }

  protected onToolbarButton(buttonId: string) {
    this.itemLookupTableCommands.onToolbarButton(buttonId);
  }

  private findTextOnKeyDown(event: KeyboardEvent) {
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

  private findTextInputEscaped() {
    this.findState.findIsExpanded = false;
    this.setFocusOnGrid();
  }

  private getSelectedRow(): ItemLookupTableRow {
    let row: ItemLookupTableRow;
    const selection = this.viewState.getSelection();
    if (selection && (selection.isSingleRowSelection || selection.isSingleCell)) {
      const rowIndex = selection.range.row1;
      row = this.itemLookupTable.tableRows[rowIndex];
    }

    return row;
  }

  protected get chooseItemButtonIsDisabled(): boolean {
    // give the user a chance to click the button whenthere os no data so we can give them advice
    if (this.itemLookupTable.tableRows.length === 0) return false;

    const selection = this.viewState.getSelection();
    if (!(selection.isSingleCell || selection.isSingleRowSelection)) return true;

    const row = this.viewState.getRowAtIndex(selection.range.row1);

    return !ViewRow.isDataItemRow(row);
  }

  protected chooseItemForRow() {
    if (this.changeItemBrowserModal) {
      if (this.itemLookupTable.tableRows.length === 0) {
        const message = this.translate('selectOneOrMoreSpecVariable', { variablesLabel: this.variablesLabel });
        this.showSnackbar(message, SnackbarEntryMessageType.Warning);
      } else {
        const itemLookupTableRow = this.getSelectedRow();

        if (itemLookupTableRow) {
          this.browserSingleSelectData.initializeToItemId = itemLookupTableRow.itemCell?.itemId;
          this.browserSingleSelectData.costLibraryItems = this.costLibraryItems;
          this.browserSingleSelectData.dialogTitle = this.translation.translate(
            'addFromCostLibraryBrowser.chooseLookupItemForAssembly'
          );

          this.showingUpdateItemBrowserDialog = true;
          this.changeItemBrowserModal.show();
        }
      }
    }
  }

  protected closeUpdateItemDialog(event: { takeoffItems: BrowserListItem[] }, confirmClicked: boolean) {
    let takeoffItems = event.takeoffItems;
    this.showingUpdateItemBrowserDialog = false;
    // Hide it first or it'll cover busy spinner
    this.changeItemBrowserModal.hide();

    if (confirmClicked && takeoffItems?.length) {
      const takeoffItem = takeoffItems[0];
      const itemLookupTableRow = this.getSelectedRow();
      const itemCell = new ItemLookupTableItemCell(takeoffItem.id, takeoffItem.code, takeoffItem.description);
      this.viewState.applyUserChange(
        itemLookupTableRow,
        FieldPath.nameof<ItemLookupTableRow>('itemCell'),
        itemCell,
        ChangeMethod.AddItemFromBrowser
      );
      this.saveChangesToAssemblyMember();
    }
  }

  private loadUserSettings() {
    this.userAppSettingManager
      .getSettingByKeys(
        FieldPath.nameof<UserDataModelValue>('itemLookupTable'),
        FieldPath.nameof<UserAppSettingsItemLookupTable>('itemCellColumnWidth')
      )
      .subscribe((width: number) => {
        if (width) this.itemCellColumnWidth = width;
      });
  }

  private writeUserSettings() {
    if (this.viewInfo && this.viewInfo.changedByUser && this.viewInfo.columns.length) {
      const width = this.viewInfo.columns[0].width;
      if (typeof width === 'number' && width != this.defaultItemColumnWidth) {
        this.userAppSettingManager.setSettingByKeys(
          width,
          FieldPath.nameof<UserDataModelValue>('itemLookupTable'),
          FieldPath.nameof<UserAppSettingsItemLookupTable>('itemCellColumnWidth')
        );
      }
    }
  }
}
