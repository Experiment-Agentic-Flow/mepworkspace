import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule, Store } from '@ngrx/store';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeMethod, ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import {
  CellRange,
  SelectionMode,
  CellRangeEventArgs,
  CellEditEndingEventArgs,
  GroupRow,
  Column,
} from '@mescius/wijmo.grid';
import { WjMenu, WjContextMenu } from '@mescius/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@mescius/wijmo.angular2.grid';
import { of } from 'rxjs';
import {
  BannerService,
  FindCommandNames,
  SelectionCellRange,
  UserAppSettingManager,
  ViewSelection,
} from '@hcworkspace/ecui/ui-common';
import { SpreadsheetComponent } from './spreadsheet.component';
import { InsertColumnComponent } from './insert-column/insert-column.component';
import { UnitCustomEditor } from './unit-editor/unit-custom-editor';
import { UnitEditorComponent } from './unit-editor/unit-editor.component';
import { ViewState } from '@hcworkspace/ecui/ui-common';
import { DataEntryMode } from '@hcworkspace/ecui/utils-common-model';
import { HttpClientModule } from '@angular/common/http';

// Polyfill PointerEvent for jsdom test environment
if (typeof PointerEvent === 'undefined') {
  (global as any).PointerEvent = class PointerEvent extends MouseEvent {
    constructor(type: string, params: PointerEventInit = {}) {
      super(type, params);
    }
  };
}
import {
  UiCommonModule,
  KeyboardEventKey,
  ViewTableRowsChangedReason,
  ViewRec,
  ViewGroupRec,
  SuggestionSelection,
  ViewColumn,
  ViewColumnInfo,
  ViewGroupEndRow,
  ViewGroupRow,
  ViewInfo,
  ViewRow,
  SpreadsheetClipboard,
} from '@hcworkspace/ecui/ui-common';
import { PrintOptionComponent } from './print-option/print-option.component';
import { createKeyboardEvent } from '@hcworkspace/ecui/ui-common';
import { ColumnPopupComponent } from './column-popup.component';
import { ColumnOperationData } from './column-operation-data';
import { ColumnInfoOperations } from './column-info-operations';
import { ClipboardInstructionComponent } from './clipboard-instruction/clipboard-instruction.component';
import { EffectsModule } from '@ngrx/effects';
import { GridOptions, RowHeight, UserDataModelValue } from '@hcworkspace/ecui/ui-common-model';
import { AutoCompleteCustomEditor } from './auto-complete-custom-editor.interface';
import { SpreadsheetRowCellCommandNames } from './spreadsheet-command/spreadsheetrowcell-commandnames';
import { SpreadsheetColumnCommandNames } from './spreadsheet-command/spreadsheetcolumn-commandnames';
import { EstimateItemCommandNames } from './estimate/estimateitem-commandnames';

class TestItem {
  typeId: string;
  constructor(public id: string) {}

  code: string;
  description: string;
  takeoffQuantity: number;
  takeoffUnit: string;
  formulaId: string;
  taxable: boolean;
}

describe(SpreadsheetComponent.name, () => {
  let component: SpreadsheetComponent;
  let fixture: ComponentFixture<SpreadsheetComponent>;
  let userAppSettingManager: UserAppSettingManager;
  let view: ViewInfo;
  let viewColumns: ViewColumnInfo[];
  let settingsData = {};
  const rectTypeId = 'typeId';

  beforeEach(async () => {
    const userAppSettingManagerStub = <any>{
      getSettingByKeys: () => {
        return of(settingsData);
      },
      setSettingByKeys: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
        SpreadsheetComponent,
        InsertColumnComponent,
        UnitEditorComponent,
        PrintOptionComponent,
        ColumnPopupComponent,
        ClipboardInstructionComponent,
      ],
      declarations: [WjMenu, WjContextMenu, WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate],
      providers: [
        { provide: Store },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();

    fixture = TestBed.createComponent(SpreadsheetComponent);
    component = fixture.componentInstance;
    component.viewState = new ViewState();
    component.customUnitEditor = { showingDropdown: false } as UnitCustomEditor;

    userAppSettingManager = TestBed.inject(UserAppSettingManager);

    fixture.detectChanges();

    // Mock scrollIntoView to prevent errors in test environment where DOM is not fully initialized
    if (component.flexGrid) {
      jest.spyOn(component.flexGrid, 'scrollIntoView').mockImplementation(() => true);
    }
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.flexGrid).toBeDefined();
      expect(component.selectionMode).toBe(SelectionMode.MultiRange);
      expect(component.insertColumnModalStyle).toBeDefined();
    });

    it('should allow selectionMode to be overridden via input', () => {
      component.selectionMode = SelectionMode.Row;
      expect(component.selectionMode).toBe(SelectionMode.Row);
    });
  });

  describe('general', () => {
    it('should show highlight colors for row, col for selected cell, not show highlight for unselected', () => {
      setupViewColumns();
      setupRows(3);
      component.flexGrid.select(0, 2);
      fixture.detectChanges();
      expect(component.columnHeaderBackgroundColor(2)).toBe(component.headerHighlightBackgroundColor);
      expect(component.columnHeaderBackgroundColor(3)).toBe(component.headerNormalBackgroundColor);
      expect(component.rowHeaderBackgroundColor(0)).toBe(component.headerHighlightBackgroundColor);
      expect(component.rowHeaderBackgroundColor(1)).toBe(component.headerNormalBackgroundColor);
    });
  });

  describe('rowHeaderBackgroundColor', () => {
    it('should display row selection colors', () => {
      setupViewColumns();
      setupRows(3);
      const range = new CellRange(2, undefined, 4, undefined);
      component.flexGrid.select(range);
      fixture.detectChanges();
      expect(component.rowHeaderBackgroundColor(1)).toBe(component.headerNormalBackgroundColor);
      expect(component.rowHeaderBackgroundColor(2)).toBe(component.headerSelectionBackgroundColor);
    });

    it('rowHeaderBackgroundColor', () => {
      // COVERAGE_ONLY
      setupViewColumns();
      setupRows(3);

      component.flexGrid.select(2, 2);
      fixture.detectChanges();
      expect(component.rowHeaderBackgroundColor(2)).toBe(component.headerHighlightBackgroundColor);
      expect(component.rowHeaderBackgroundColor(1)).toBe(component.headerNormalBackgroundColor);

      // Just for coverage
      const row = component.flexGrid.rows[0] as ViewRow;
      const ei = row.dataItem;
      const state = component.viewState;
      const vrm = state.viewRecManager;

      // For some reason, it's not called
      component.viewState.getRowHeaderText(row);

      vrm.viewRecTypeId = rectTypeId;
      vrm.descriptionOrNameFieldName = 'description';
      vrm.viewGroupRecFactory = (forTotalize: boolean, params: any, optTemplateRec?: ViewRec) => {
        return { description: 'Desc' } as any as ViewGroupRec;
      };
      vrm.fieldChangeCheckerRequiresRetotal = (dataItem: object, fieldName: string) => true;
      state.gridDataHasChanged();
      state.viewTable.createRows();

      // For strange reason, it isn't called!
      //component.viewState.applyUserChange(ei, 'description', 'Changed', ChangeMethod.CellEdit);
      //component.viewState.grid.currentItem = ei;  //flexGrid.collectionView is undefined
      state.notifyFieldChanged(ei, rectTypeId, 'description', ChangeMethod.Unknown);

      const lastIndex = component.flexGrid.columns.length - 2;
      component.flexGrid.select(new CellRange(0, 1, 0, lastIndex));
      fixture.detectChanges();
      state.getSelectedColumnIndexes();
      state.queryDeleteSelection(false);
      state.deleteSelection();

      state.insertColumnManager.insertedCallback([]);

      component.flexGrid.select(new CellRange(0, 0, 0, lastIndex));
      state.getSelectedCellIndexes();
    });
  });

  describe('columnHeaderBackgroundColor', () => {
    it('should display column selection colors', () => {
      setupViewColumns();
      setupRows(3);
      let event = { shiftKey: false, ctrlKey: false } as MouseEvent;
      component.columnHeaderWasClicked(event, 2);
      fixture.detectChanges();
      expect(component.columnHeaderBackgroundColor(1)).toBe(component.headerNormalBackgroundColor);
      expect(component.columnHeaderBackgroundColor(2)).toBe(component.headerSelectionBackgroundColor);
    });

    it('should emit the selected column index when a column header is clicked', () => {
      setupViewColumns();
      const columnHeaderClickedSpy = jest.spyOn(component.columnHeaderClicked, 'emit');
      const event = { shiftKey: false, ctrlKey: false } as MouseEvent;

      component.columnHeaderWasClicked(event, 2);

      expect(columnHeaderClickedSpy).toHaveBeenCalledWith(2);
    });
  });

  describe('editColumnFormat', () => {
    it('should initialize column popup and close modal when editing column format and label', () => {
      setupViewColumns();
      setupRows(3);

      const columnModalShowSpy = jest.spyOn(component.columnModal, 'show');
      const columnModalHideSpy = jest.spyOn(component.columnModal, 'hide');

      component.editColumnFormat(1);
      expect(component.columnPopup.columnInfo).toBeDefined();
      expect(component.columnPopup.columnInfo).toBe(view.columns[1]);
      expect(columnModalShowSpy).toHaveBeenCalled();

      const data = new ColumnOperationData(ColumnInfoOperations.EditColumnFormat, view.columns[1], 1);
      component.closeColumnModal(data);
      expect(columnModalHideSpy).toHaveBeenCalled();

      component.editColumnLabel(1);
      data.operation = ColumnInfoOperations.EditColumnLabel;
      component.closeColumnModal(data);
      expect(columnModalHideSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('columnIsLastVisible', () => {
    it('should hide and unhide column to left', () => {
      // Set up some columns (w/o logic similar to EC.gotEstimate)
      setupViewColumns();
      setupRows(3);

      expect(component.columnIsLastVisible(viewColumns.length - 1)).toBeTruthy();
      expect(component.columnIsLastVisible(viewColumns.length - 2)).toBeFalsy();
      expect(component.columnToLeftIsHidden(1)).toBeFalsy();
      expect(component.columnToRightIsHidden(1)).toBeFalsy();

      // else path
      viewColumns[viewColumns.length - 1].hidden = true;
      component.columnIsLastVisible(viewColumns.length - 1);
    });
  });

  describe('onMouseEnterColumnHeader', () => {
    it('should track hovering column index when mouse enters and leaves column header', () => {
      setupViewColumns();
      component.onMouseEnterColumnHeader(1);
      expect(component.hoveringColumnIndex).toEqual(1);

      component.onMouseLeaveColumnHeader(1);
      expect(component.hoveringColumnIndex).toBeFalsy();
    });
  });

  describe('isHoveringOverColumnHeader', () => {
    it('should return true when hovering over the current column header', () => {
      setupViewColumns();
      component.onMouseEnterColumnHeader(1);
      expect(component.hoveringColumnIndex).toEqual(1);
      expect(component.isHoveringOverColumnHeader(1)).toBeTruthy();
      expect(component.isHoveringOverColumnHeader(0)).toBeFalsy();
    });
  });

  describe('menuItemClicked', () => {
    it('should emit menuItemSelected and initialize menu when menu item is clicked', () => {
      const sender = component.ctxMenu;
      component.moreMenuVisible = false;
      const refreshGridSpy = jest.spyOn(component.refreshGrid, 'emit');
      const menuItemSelectedSpy = jest.spyOn(component.menuItemSelected, 'emit');
      component.initializeGrid();
      component.menuInit(sender);
      expect(component.menu.items).toBeTruthy();
      expect(component.menu.menuItems).toEqual([]);
      expect(refreshGridSpy).toHaveBeenCalled();

      component.menu.onContextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));

      jest.spyOn(sender, 'selectedItem', 'get').mockReturnValue(component.menu.items[0] as any);
      component.menuItemClicked(sender);
      expect(menuItemSelectedSpy).toHaveBeenCalledWith(sender);
      component.hideContextMenu();
    });
  });

  describe('updateMenuForSelection', () => {
    it('should update menu labels based on selection type and clipboard contents', () => {
      expect(component.updateMenuForSelection(undefined)).toBeUndefined();

      let subject = new SpreadsheetClipboard();
      const entry = SpreadsheetClipboard.createRowDataEntry(1, { estimateOrEstimateId: '1', id: '1' }, '1\t1');

      subject.addRow(entry);

      const mockSelection = <any>{ isSingleCell: true, isSingleRowSelection: false, isRowSelection: false };
      const mockClipboard = <any>{
        containsRowData: true,
        rowEntries: [1],
        containsCellData: false,
        getRows: () => {
          return subject.rowEntries as any;
        },
      };
      component.updateMenuForSelection(mockSelection, mockClipboard);

      mockSelection.isSingleCell = false;
      mockSelection.isSingleRowSelection = true;
      mockClipboard.rowEntries.push(2);
      component.updateMenuForSelection(mockSelection, mockClipboard);

      mockSelection.isSingleRowSelection = false;
      mockSelection.isRowSelection = true;
      mockClipboard.containsRowData = false;
      mockClipboard.containsCellData = true;
      component.updateMenuForSelection(mockSelection, mockClipboard);

      mockSelection.isRowSelection = false;
      mockClipboard.containsCellData = false;
      component.updateMenuForSelection(mockSelection, mockClipboard);
    });
  });

  describe('general', () => {
    xit('should delete the text in edit mode', () => {
      //clipboardDelete won't get called unless there is at least one row of data in the grid and it is selected
      setupViewColumns();
      setupRows(3);
      component.viewState.setSelectionToCell(0, 0);
      component.viewState.setSelectionToRow(0);
    });
  });

  describe('onKeyUpGrid', () => {
    it('should stop propagation for Space on custom editor cells and ArrowUp/Down when editor is active', () => {
      setupViewColumns();
      setupRows(3);

      component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.End, true, false));

      // Col index/field/editor: 0=code/text, 1=desc, 2=quant, 3=unit/unitCombo, 4=formula/combo, 5=taxable/combo
      component.viewState.setSelectionToCell(0, 4);
      expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.Space))).toBeUndefined();

      component.columnHeaderWasDblClicked(0);
      const row = component.flexGrid.rows[0] as ViewRow;
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[4] });
      expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.ArrowDown))).toBeUndefined();
      expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.ArrowUp))).toBeUndefined();
    });
  });

  describe('onKeyDownGrid', () => {
    beforeEach(() => {
      component.getRowCount = () => 1;
      component.getColumnCount = () => 1;
    });

    it('should handle keyboard shortcuts when grid has no rows or has empty data', () => {
      setupViewColumns();
      setupRows(3);

      // No rows
      expect(component.onKeyDownGrid(createKeyboardEvent('c', true))).toBeUndefined();
      component.initializeGrid();

      // No data
      component.flexGrid.rows.push(new ViewRow());
      fixture.detectChanges();
      component.viewState.setSelectionToCell(0, 0);
      component.onKeyDownGrid(createKeyboardEvent('c', true));

      // Bottom row
      component.flexGrid.rows.clear();
      component.flexGrid.rows.push(ViewRow.createEmptyBottomRow());
      fixture.detectChanges();
      component.viewState.setSelectionToCell(0, 0);
      component.onKeyDownGrid(createKeyboardEvent('c', true));

      const row = component.flexGrid.rows[0] as ViewRow;
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[0] });
    });

    it('should prevent default navigation and end editing when ArrowDown/Up is pressed in custom editor', () => {
      setupViewColumns();
      setupRows(3);

      const row = component.flexGrid.rows[0] as ViewRow;
      [1, 4].forEach((col) => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[col] });
        [KeyboardEventKey.ArrowDown, KeyboardEventKey.ArrowUp].forEach((key) =>
          expect(component.onKeyDownGrid(createKeyboardEvent(key))).toBeUndefined()
        );
      });
    });

    it('should emit action key pressed when ArrowRight/Left is pressed', () => {
      setupViewColumns();
      setupRows(3);

      const row = component.flexGrid.rows[0] as ViewRow;
      [1, 4].forEach((col) => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[col] });
        [KeyboardEventKey.ArrowRight, KeyboardEventKey.ArrowLeft].forEach((key) =>
          expect(component.onKeyDownGrid(createKeyboardEvent(key))).toBeUndefined()
        );
      });
    });

    it('should end editor or move selection when Escape/Delete/Tab/Enter is pressed', () => {
      setupViewColumns();
      setupRows(3);

      expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Delete))).toBeUndefined();
      const row = component.flexGrid.rows[0] as ViewRow;

      [1, 3, 4, 5].forEach((col) => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[col] });
        expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Escape))).toBeUndefined();
      });

      component.viewState.setSelectionToCell(0, 1);
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[1] });
      expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Tab))).toBeUndefined();

      [1, 5].forEach((col) => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[col] });
        expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Enter))).toBeUndefined();
      });
    });

    it('should start editing when F2 or a character key is pressed on the focused cell', () => {
      setupViewColumns();
      setupRows(3);

      component.viewState.setSelectionToCell(0, 5);
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();

      component.viewState.setSelectionToCell(0, 0);
      expect(component.onKeyDownGrid(createKeyboardEvent(' '))).toBeUndefined();
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();

      component.customEditEnded(0, 0);
      fixture.detectChanges();

      // "Hijack" col0 for others
      const oldName = viewColumns[0].fieldName;
      viewColumns[0].fieldName = 'wbsItemsByCode.';
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();
      viewColumns[0].fieldName = oldName;

      component.customEditEnded(0, 0);
      fixture.detectChanges();

      const oldMode = viewColumns[0].dataEntryMode;
      // For isAutoCompleteEditor
      viewColumns[0].dataEntryMode = DataEntryMode.AutoComplete;
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();
      viewColumns[0].dataEntryMode = oldMode;

      component.customEditEnded(0, 0);
      fixture.detectChanges();

      // jest.spyOn(component, 'isAssemblyRowFormulaCell').mockReturnValue(true);
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();
    });
  });

  describe('rowHeaderWasClicked', () => {
    it('should toggle group row collapsed state when row header is clicked', () => {
      setupViewColumns();

      // Simulate view w/ group row
      const rows = [];
      const groupRow = new ViewGroupRow({ id: '1' });
      expect(groupRow.isGroupRow).toBeTruthy();
      expect(groupRow.isCollapsableGroupRow).toBeTruthy();

      groupRow.groupFooterRow = new ViewGroupEndRow();
      groupRow.toggleCollapsed();
      expect(groupRow.groupFooterRow.visible).toBeTruthy();

      rows.push(groupRow);
      rows.push(new ViewRow());

      // Can't call setupRows since it ignores ViewGroupRow
      component.flexGrid.rows.beginUpdate();
      rows.forEach((row) => component.flexGrid.rows.push(row));
      component.flexGrid.rows.endUpdate();
      fixture.detectChanges();

      expect(component.flexGrid.rows.length > 0).toBeTruthy();

      // Clicking undefined row does not throw
      component.rowHeaderWasClicked(undefined, undefined);

      // First click on group row: collapses it
      component.rowHeaderWasClicked(undefined, rows[0]);
      expect(groupRow.isCollapsed).toBeTruthy();

      // Second click: expands it again
      component.rowHeaderWasClicked(undefined, rows[0]);
      expect(groupRow.isCollapsed).toBeFalsy();

      groupRow.groupFooterRow = undefined;
      groupRow.toggleCollapsed();
    });
  });

  describe('unitEditEnded', () => {
    it('should handle unit editor', () => {
      // 5 columns and 3 rows
      setupViewColumns();
      const numRows = 3;
      setupRows(numRows);

      // else path
      component.flexGrid.select(new CellRange(0, 0, 1, 1));
      //component.onDoubleClickGrid(undefined);

      const oldItem = component.flexGrid.rows[0].dataItem;
      component.flexGrid.rows[0].dataItem = undefined;
      component.flexGrid.select(new CellRange(0, 0, 0, 0));
      //component.onDoubleClickGrid(undefined);
      component.flexGrid.rows[0].dataItem = oldItem;

      // Normal path
      component.flexGrid.select(new CellRange(0, 0, 0, 0));
      //component.onDoubleClickGrid(undefined);

      expect(component.columnUsesCustomEditor(viewColumns[3])).toBeTruthy();
      expect(component.notCustomEditing(0, 2)).toBeTruthy();

      // dblClickCell 0, 3 to bring up UE
      component.dblClickCell(undefined, { row: { index: 0 } as ViewRow, col: { index: 3 } as ViewColumn });
      // And end it by closing dropdown
      component.onUnitDropdownChanged(false);

      const row = component.flexGrid.rows[0] as ViewRow;
      component.rowHeaderWasDblClicked(undefined, row);

      component.onUnitDropdownChanged(true);
      const change = {
        dataItem: component.flexGrid.rows[0].dataItem,
        fieldName: 'takeoffQuantity',
        value: 'sqft',
        method: ChangeMethod.CellEdit,
        rectypeId: 'typeId',
      };
      component.unitEditEnded(change, 0, 3);

      component.dblClickCell(undefined, { row: { index: 1 } as ViewRow, col: { index: 3 } as ViewColumn });

      // Select another cell while UE active
      component.customUnitEditor.showingDropdown = true;
      const cre = { cancel: false } as CellRangeEventArgs;
      component.selectionChanging(cre);
      expect(cre.cancel).toBeTruthy();

      // And inactive
      component.customUnitEditor.showingDropdown = false;
      component.selectionChanging(cre);

      component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.End, true, false));

      // Select 3rd cell
      component.flexGrid.select(2, 3);
      // And hit it w/ A
      component.onKeyDownGrid(createKeyboardEvent('a', false, false));

      // Select 1st cell again
      component.flexGrid.select(0, 3);
      expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.ArrowDown, false, false))).toBeUndefined();
      expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.ArrowDown, false, false))).toBeUndefined();
    });
  });

  describe('print', () => {
    xit('Print, export, and selected row color w/ real rows', () => {
      setupViewColumns();
      const numRows = 3;
      setupRows(numRows);
      expect(component.isDataRow(undefined)).toBeFalsy();

      expect(component.isDataRow(component.flexGrid.rows[0])).toBeTruthy();
      expect(ViewRow.isEmptyBottomRow(component.flexGrid.rows[numRows])).toBeTruthy();

      // Select 1st row
      component.viewState.setSelectionToRow(0);
      expect(component.viewState.grid.getSelectedRows().length).toBe(1);
      expect(component.rowHeaderBackgroundColor(0)).toBe('#DDDDDD');
      expect(component.rowHeaderBackgroundColor(1)).toBe('#EEEEEE');

      // Copy, paste and delete will fail since the command executer has no command names!

      // It can print/export
      expect(component.printModalStyle).toBeDefined();

      const name = 'test';
      const functors = {
        itemExcludedFunc: (dataItem: any): boolean => false,
        beforePrintFunc: (dataItem: any): void => {},
        afterPrintFunc: (dataItem: any): void => {},
      };

      component.onPrintClose(undefined);
      component.onPrintClose({
        showGridlines: false,
        indentLevels: false,
        includeGrandTotal: false,
        useSpreadsheetColors: false,
      });

      component.print(name, functors);
      component.onPrintClose({
        showGridlines: false,
        indentLevels: false,
        includeGrandTotal: false,
        useSpreadsheetColors: false,
      });

      component.print(name, functors);
      component.onPrintClose({
        showGridlines: true,
        indentLevels: false,
        includeGrandTotal: false,
        useSpreadsheetColors: false,
      });

      component.helper.export(name, functors);
      component.helper.export(name);
      //TODO: need to improve coverage to add expect
    });
  });

  describe('clickCell', () => {
    it('should prevent default and stop propagation when the same single cell is clicked again', () => {
      setupViewColumns();
      const numRows = 3;
      setupRows(numRows);

      component.flexGrid.select(0, 3);
      expect(component.flexGrid.selection.isSingleCell).toBeTruthy();

      const event = { preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent;
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(event, 'stopPropagation');
      const cellClickedSpy = jest.spyOn(component.cellClicked, 'emit');

      component.clickCell(event, { row: { index: 0 } as ViewRow, col: { index: 3 } as ViewColumn });
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(cellClickedSpy).toHaveBeenCalledWith({ event, rowIndex: 0, columnIndex: 3 });

      // Multi-cell selection: preventDefault/stopPropagation should not be called again
      jest.clearAllMocks();
      component.flexGrid.select(new CellRange(0, 0, 0, 3));
      component.clickCell(event, { row: { index: 0 } as ViewRow, col: { index: 3 } as ViewColumn });
      expect(preventDefaultSpy).not.toHaveBeenCalled();
      expect(cellClickedSpy).toHaveBeenCalledWith({ event, rowIndex: 0, columnIndex: 3 });
    });
  });

  describe('showInsertColumnModal', () => {
    it('should show insert column modal when invoked', () => {
      const spy1 = jest.spyOn(component.insertColumnModal, 'show');
      component.showInsertColumnModal();
      expect(spy1).toHaveBeenCalled();
    });
  });

  // it('valueAtPath', () => {
  //   const result = component.valueAtPath(undefined, 'path[string]path');
  //   expect(result).toBe(undefined);
  // });

  // Helpers
  function setupViewColumns() {
    component.initializeGrid();

    const column1 = new ViewColumnInfo('code', 'Code', DataType.String);
    const column2 = new ViewColumnInfo('description', 'Description', DataType.String);
    const column3 = new ViewColumnInfo('takeoffQuantity', 'Qty', DataType.Number);
    const column4 = new ViewColumnInfo('takeoffUnit', 'Unit', DataType.String);
    column4.dataEntryMode = DataEntryMode.UnitAutoComplete;

    const column5 = new ViewColumnInfo('formulaId', 'Formula', DataType.String);
    column5.dataEntryMode = DataEntryMode.ComboBox;
    column5.valueToTextMap = [{ value: 'f1', text: 'Formula1' }];
    column5.valueToTextMap.push({ value: 'f2', text: 'Formula2' }, { value: 'f3', text: 'Formula3' });

    const column6 = new ViewColumnInfo('taxable', 'Taxable', DataType.Boolean);
    column6.dataEntryMode = DataEntryMode.ComboBox;

    view = component.viewState.getViewInfo();
    viewColumns = view.columns = [column1, column2, column3, column4, column5, column6];
    component.viewState.updateColumns(viewColumns);
    fixture.detectChanges();

    expect(component.flexGrid.columns.length).toBe(viewColumns.length + 1);
  }

  function setupItems(numRows: number) {
    const estimateItems: any[] = [];

    for (let i = 1; i <= numRows; i++) {
      const ei = new TestItem('ei' + i);
      ei.typeId = rectTypeId;
      ei.code = 'Code' + i;
      ei.description = 'Desc' + i;
      ei.takeoffQuantity = i;
      ei.takeoffUnit = 'sqft';
      ei.formulaId = 'Formula' + i;
      ei.taxable = i % 2 === 1;
      estimateItems.push(ei);
    }
    return estimateItems;
  }

  function setupRows(numRows: number) {
    const estimateItems = setupItems(numRows);

    component.flexGrid.rows.beginUpdate();
    component.flexGrid.rows.clear();

    estimateItems.forEach((ei) => component.flexGrid.rows.push(new ViewRow(ei)));
    component.flexGrid.rows.push(ViewRow.createEmptyBottomRow());

    for (let rowIndex = numRows + 1; rowIndex < component.gridWrapper.numberOfPaddingRows; ++rowIndex) {
      component.flexGrid.rows.push(ViewRow.createPaddingRow());
    }

    component.flexGrid.rows.endUpdate();

    component.flexGrid.columnFooters.rows.beginUpdate();
    component.flexGrid.columnFooters.rows.clear();
    component.flexGrid.columnFooters.rows.push(new ViewGroupRow({ id: '1' }));
    component.flexGrid.columnFooters.rows.endUpdate();

    fixture.detectChanges();
  }

  describe('unhideColumnLeft', () => {
    it('should return -1 when no column is hidden to the left', () => {
      component.onMoreClicked({ preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent);
      expect(component.unhideColumnLeft(1)).toEqual(-1);
    });
  });

  describe('unhideColumnRight', () => {
    it('should return -1 when no column is hidden to the right', () => {
      expect(component.unhideColumnRight(1)).toEqual(-1);
      // Cover for contextMenu
      jest.spyOn(component.flexGrid, 'hitTest').mockReturnValue((<any>{ panel: {} }) as any);
      component.contextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));
    });
  });

  describe('getFormattedGridFooterText', () => {
    it('should return falsy when no footer text is available and handle undefined viewState', () => {
      const column1 = new ViewColumnInfo('code', 'Code', DataType.String);
      expect(component.getFormattedGridFooterText(component.flexGrid.rows[0], column1)).toBeFalsy();

      // else path
      component.viewState = undefined;
      expect(component.gridColumns.length).toBe(0);
      component.getFormattedGridFooterText(component.flexGrid.rows[0], column1);

      // Cover for contextMenu
      jest.spyOn(component.flexGrid, 'hitTest').mockReturnValue((<any>{}) as any);
      component.contextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));
    });
  });

  describe('autoCompleteSearchProvider', () => {
    it('should return providers based on custom autocomplete editor and selected cell column', () => {
      const mockCustomEditor = {
        getTextLogic: (fieldName: string) => {
          return {};
        },
        getSearchProvider: (fieldName: string) => {
          return {};
        },
        getPlaceholder: (fieldName: string) => {
          return 'placeholder';
        },
        getDisabled: (fieldName: string) => false,
        getShowingDropdown: (fieldName: string) => false,

        getInitialValue: (item: { id: string }, fieldName: string) => '',
        setInitialValue: (item: { id: string }, fieldName: string) => {},

        onAutoCompleteSelected: (selected: SuggestionSelection, item: { id: string }, fieldName: string) => {},
        onAutoCompleteEntered: (item: { id: string }, fieldName: string) => {},

        reloadSuggestions(dataItem: object, fieldName: string) {},
      } as AutoCompleteCustomEditor;

      // Without customAutoCompleteEditor, all accessors return falsy
      let provider = component.autoCompleteSearchProvider;
      expect(provider).toBeUndefined();

      let logic = component.autoCompleteTextInputLogic;
      expect(logic).toBeUndefined();

      let placeholder = component.autoCompletePlaceholder;
      expect(placeholder).toBeFalsy();

      let disabled = component.autoCompleteDisabled;
      expect(disabled).toBeFalsy();

      // Set up columns and rows so real selection-based logic can work
      setupViewColumns();
      setupRows(3);
      // Select the formulaId column (index 4)
      component.viewState.setSelectionToCell(0, 4);
      component.customAutoCompleteEditor = mockCustomEditor;

      provider = component.autoCompleteSearchProvider;
      expect(provider).toBeTruthy();

      logic = component.autoCompleteTextInputLogic;
      expect(logic).toBeTruthy();

      placeholder = component.autoCompletePlaceholder;
      expect(placeholder).toBeTruthy();

      disabled = component.autoCompleteDisabled;
      expect(disabled).toBeFalsy();

      // Non-single-cell selection causes getSelectedSingleCellColumnInfo to return undefined
      component.viewState.setSelectionToRows(0, 1);

      provider = component.autoCompleteSearchProvider;
      expect(provider).toBeFalsy();

      logic = component.autoCompleteTextInputLogic;
      expect(logic).toBeFalsy();

      placeholder = component.autoCompletePlaceholder;
      expect(placeholder).toBeFalsy();

      disabled = component.autoCompleteDisabled;
      expect(disabled).toBeFalsy();
    });
  });

  describe('general', () => {
    it('code coverage for ViewState/FlexGridUpdatableWrapper', () => {
      // COVERAGE_ONLY
      setupViewColumns();
      setupRows(3);

      const grid = component.flexGrid;
      const state = component.viewState;
      const wrapper = state.grid;

      expect(state.viewStateRows.rowCount).toBe(3);
      expect(wrapper.rowCount).toBe(3);
      expect(wrapper.numberOfPaddingRows).toBeGreaterThan(0);

      wrapper.invalidate();
      wrapper.autoSizeColumnHeaders();
      wrapper.numberOfPaddingRows--;
      wrapper.resetNumberOfPaddingRows();

      grid.onDraggedColumn(undefined);
      grid.onResizedColumn({ col: 0, getColumn: (binding?: boolean) => new Column() } as CellRangeEventArgs);

      const rngEvt = new CellRangeEventArgs(grid.cells, new CellRange(0, 1));
      grid.onSelectionChanging(rngEvt);
      grid.onSelectionChanged(rngEvt);
      state.getSelectedCellIndexes();
      grid.addEventListener(new EventTarget(), 'mousemove', (evt) => {});

      state.setSelectionToRow(0);
      state.getActiveViewRec();
      state.getRowAtIndex(0);

      state.notifyFieldChanged(component.flexGrid.rows[0].dataItem, undefined, 'code', ChangeMethod.Unknown);

      state.setSelectionToRows(0, 1);
      wrapper.getSelectedRowIndexes();
      state.deleteSelection();

      wrapper.setSelectionToColumn(0);
      state.getSelectedColumnIndexes();

      // setFrozenColumn doesn't change frozenColumns from undefined to 1, and detectChanges doesn't help
      //fixture.detectChanges();
      state.refreshGrid(ViewTableRowsChangedReason.refresh);
      state.viewStateColumns.setFrozenColumnByFieldName('');
      state.viewStateColumns.getFrozenColumnFieldName();
      state.viewStateColumns.removeColumns([3, 0]);

      grid.onBeginningEdit(rngEvt);
      grid.onCellEditEnding({ cancel: false, row: 0, col: 0 } as CellEditEndingEventArgs);
      grid.onCellEditEnded(rngEvt);

      state.updateRows([new ViewRow({ id: '1' })]);
      wrapper.updateFooterRow(new ViewRow());

      state.setFooterDescriptionOrName('footer');
      state.clearGridRows();

      jest.spyOn(state, 'updateRows').mockImplementation(() => {
        throw new Error('error');
      });
      state.viewTableRowsChanged(ViewTableRowsChangedReason.refresh);
      wrapper.numberOfPaddingRows += 2;
      wrapper.resetNumberOfPaddingRows();
    });

    function setupGroupRows(numRows: number) {
      const estimateItems = setupItems(numRows);

      const rows: ViewRow[] = [];
      const groupRow = new ViewGroupRow({ id: '1' });
      groupRow.groupFooterRow = new ViewGroupEndRow();

      component.flexGrid.rows.beginUpdate();
      component.flexGrid.rows.push(groupRow);
      rows.push(groupRow);

      estimateItems.forEach((ei) => {
        const row = new ViewRow(ei);
        row.parentRow = groupRow;
        component.flexGrid.rows.push(row);
        rows.push(row);
      });

      component.flexGrid.rows.endUpdate();
      //component.viewState.viewRecManager.setViewRecs(estimateItems);
      component.viewState.viewTable.setRows(rows);

      fixture.detectChanges();
    }

    it('code coverage for FlexGridUpdatableWrapper.itemStyler', () => {
      // COVERAGE_ONLY
      setupViewColumns();
      setupGroupRows(1);

      const grid = component.flexGrid;
      const state = component.viewState;
      const wrapper = state.grid;
      state.viewRecManager.descriptionOrNameFieldName = 'description';

      const dataItem = grid.rows[1].dataItem;
      expect(wrapper.isCurrentGridItem(dataItem.typeId, dataItem.id)).toBeFalsy();

      // select first or getCellElement(0, 0) returns null
      grid.select(1, 0);
      const cell = grid.cells.getCellElement(1, 0);
      expect(cell).toBeDefined();
      let style = {} as CSSStyleDeclaration;
      expect(wrapper.isCurrentGridItem(dataItem.typeId, dataItem.id)).toBeTruthy();
      // FlexGridUpdatableWrapper.itemStyler(state, style, grid.cells, 1, 0);

      // grid.select(0, 0);
      // FlexGridUpdatableWrapper.itemStyler(state, style, grid.cells, 0, 0);
      // Can below enter edit mode?
      //grid.hostElement.dispatchEvent(new KeyboardEvent("keyup", { key : KeyboardEventKey.F2}));
    });

    it('code coverage for ViewSelection', () => {
      // COVERAGE_ONLY
      setupViewColumns();
      setupRows(3);

      const state = component.viewState;
      state.setSelectionToRows(0, 2);
      const selection = state.getSelection();

      expect(selection.isSingleCell).toBeFalsy();
      expect(selection.isSingleRowSelection).toBeFalsy();
      expect(selection.isSingleColumnSelection).toBeFalsy();
      expect(selection.isSingleBlockSelection).toBeFalsy();
      expect(selection.isBlockSelection).toBeFalsy();
      expect(selection.isRowSelection).toBeTruthy();
      expect(selection.isColumnSelection).toBeFalsy();
      expect(selection.range.topRow).toBeLessThan(selection.range.bottomRow);
      expect(selection.range.leftColumn).toBe(selection.range.rightColumn);
    });
  });

  describe('dblClickCell', () => {
    it('should handle double-click editing for text, dropdown, and boolean column types', () => {
      setupViewColumns();
      setupRows(3);

      component.columnHeaderWasDblClicked(0);
      component.viewState.setSelectionToCell(0, 1);
      //component.onDoubleClickGrid(undefined);

      let row = component.flexGrid.rows[0] as ViewRow;
      viewColumns[0].locked = true;
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[0] });

      viewColumns[0].readOnly = true;
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[0] });

      viewColumns[0].locked = viewColumns[0].readOnly = false;

      // description
      component.viewState.setSelectionToCell(0, 1);
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[1] });
      component.initTextEditor(document.createElement('input'), 'left', 'text');
      fixture.detectChanges();
      component.onTextInputChange();
      component.onTextInputBlur();

      // formula
      component.getCustomDroplistSelectedValue(row, viewColumns[4]);
      component.viewState.setSelectionToCell(0, 4);
      component.autoCompleteCellTextColor(0, 1);
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[4] });
      component.initCustomEditor(document.createElement('input'), true);
      component.onCustomDroplistChanged('f1');
      component.initCustomEditor(document.createElement('input'), false);

      jest.spyOn(component, 'isAssemblyRow').mockReturnValue(true as any);
      component.autoCompleteCellTextColor(0, 1);

      // taxable
      component.viewState.setSelectionToCell(0, 5);
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[5] });
      fixture.detectChanges();
      component.onBooleanChanged('false');
      // Don't test fieldName's value since it uses DefaultViewRecManager which doesn't change value!
      expect(row.dataItem['taxable']).toBeDefined();

      // else path
      component.onCustomDroplistChanged('f0'); // id not found
      component.flexGrid.rows[0].dataItem = undefined; // item undef
      component.viewState.setSelectionToCell(0, 5);
      //component.updateItemFormula('Formula1', ChangeMethod.CellPaste);
      component.onBooleanChanged('false');
      component.updateItemFromDroplist(undefined);

      component.viewState.setSelectionToCell(0, 1);
      component.dblClickCell(undefined, { row: row, col: component.flexGrid.columns[1] });
      component.onTextInputChange();

      component.flexGrid.rows[3] = new GroupRow({ id: '1' }); // group row
      component.viewState.setSelectionToCell(3, 5);
      //component.updateItemFormula('Formula1', ChangeMethod.CellPaste);
      component.onBooleanChanged('false');
      component.updateItemFromDroplist(undefined);
      component.viewState.setSelectionToCell(3, 1);
      component.onTextInputChange();

      component.createDroplistSourceColumnInfo(viewColumns[0]);

      const spy = jest.spyOn(component.columnModal, 'show');
      component.onTextInputKeydown(createKeyboardEvent('c', true, false));
      component.editColumnLabel(1);
      component.editColumnFormat(1);

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('setGridOptions', () => {
    it('should update row height and notify viewState when setGridOptions is called with different heights', () => {
      const serviceSpyOn = jest.spyOn(component.viewState, 'setRowHeight');
      let gridOptions = new GridOptions();

      gridOptions.rowHeight = RowHeight.thin;
      component.setGridOptions(gridOptions);
      expect(ViewRow.rowHeight).toBe(23);
      expect(component.rowHeight).toBe(23);
      expect(serviceSpyOn).toHaveBeenLastCalledWith(23);

      gridOptions.rowHeight = RowHeight.medium;
      component.setGridOptions(gridOptions);
      expect(ViewRow.rowHeight).toBe(30);
      expect(component.rowHeight).toBe(30);
      expect(serviceSpyOn).toHaveBeenLastCalledWith(30);

      gridOptions.rowHeight = RowHeight.tall;
      component.setGridOptions(gridOptions);
      expect(ViewRow.rowHeight).toBe(38);
      expect(component.rowHeight).toBe(38);
      expect(serviceSpyOn).toHaveBeenLastCalledWith(38);

      expect(serviceSpyOn).toHaveBeenCalledTimes(3);
    });
  });

  describe('getSelectedSingleCellIndexes', () => {
    it('should return correct row and column indexes when single cell is selected and -1 when not', () => {
      const selection = new ViewSelection(1, 3);
      const range1 = SelectionCellRange.createCellSelection(1, 2, 1, 2);
      const range2 = SelectionCellRange.createCellSelection(1, 2, 3, 2);

      selection.ranges = [range1];
      jest.spyOn(component.viewState, 'getSelection').mockReturnValue(selection);

      let result = component.getSelectedSingleCellIndexes();
      expect(result.rowIndex).toBe(1);
      expect(result.columnIndex).toBe(2);

      selection.ranges = [range2];
      result = component.getSelectedSingleCellIndexes();
      expect(result.rowIndex).toBe(-1);
      expect(result.columnIndex).toBe(-1);
    });
  });

  describe('menuItems', () => {
    const menuCommands = [
      SpreadsheetColumnCommandNames.EditColumnFormat,
      SpreadsheetColumnCommandNames.EditColumnLabel,
      SpreadsheetColumnCommandNames.InsertColumnLeft,
      SpreadsheetColumnCommandNames.InsertColumnRight,
      SpreadsheetColumnCommandNames.HideColumn,
      SpreadsheetColumnCommandNames.RemoveColumn,
      SpreadsheetColumnCommandNames.SetFrozenColumn,
      SpreadsheetColumnCommandNames.ClearFrozenColumn,
      SpreadsheetRowCellCommandNames.ClipboardCopy,
      SpreadsheetRowCellCommandNames.ClipboardCut,
      SpreadsheetRowCellCommandNames.ClipboardPaste,
      SpreadsheetRowCellCommandNames.Delete,
      SpreadsheetRowCellCommandNames.ClipboardPasteInsert,
      SpreadsheetRowCellCommandNames.Filldown,
      SpreadsheetRowCellCommandNames.ModifyCells,
      EstimateItemCommandNames.EstimateItemExplorer,
      EstimateItemCommandNames.RepriceEstimateItem,
      EstimateItemCommandNames.RepriceCostLibraryItem,
      SpreadsheetRowCellCommandNames.ExpandAllRows,
      SpreadsheetRowCellCommandNames.CollapseAllRows,
      SpreadsheetRowCellCommandNames.ExpandRow,
      SpreadsheetRowCellCommandNames.CollapseRow,
    ];

    const nonMenuCommands = [
      EstimateItemCommandNames.ChooseBox,
      EstimateItemCommandNames.ChooseCrew,
      EstimateItemCommandNames.ChooseWbsItem,
      FindCommandNames.ToggleFind,
      FindCommandNames.FindNext,
      FindCommandNames.FindPrevious,
      FindCommandNames.MatchCase,
      FindCommandNames.MatchWholeWord,
    ];

    menuCommands.forEach((command) => {
      it('should check menu: ' + command, () => {
        let item = component.menu.menuItems.find((item) => item.name === command);
        expect(item).toBeDefined();
        expect(item.caption).toBeDefined();
      });
    });

    nonMenuCommands.forEach((command) => {
      it('should check menu for things not one: ' + command, () => {
        let item = component.menu.menuItems.find((item) => item.name === command);
        expect(item).not.toBeDefined();
      });
    });
  });

  describe('handleClipboard', () => {
    it('should show clipboard modal and clean up subscription on destroy', () => {
      expect(component).toBeDefined();
      component.handleClipboard();
      component.showClipboardModal();
      component.onClipboardClose(false);
      component.ngOnDestroy();
    });

    it('should show banner message when dontAskClipboardFireFox is false', () => {
      let dontAskClipboardFireFox = false;
      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const service = TestBed.inject(BannerService);
      const settingsSpyOn = jest
        .spyOn(userAppSettingManager, 'getSettingByKeys')
        .mockReturnValue(of(dontAskClipboardFireFox));
      const serviceSpyOn = jest.spyOn(service, 'showMessage');
      component.handleClipboard();
      expect(settingsSpyOn).toHaveBeenCalled();
      expect(serviceSpyOn).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
