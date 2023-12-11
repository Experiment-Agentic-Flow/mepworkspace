import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { StoreModule, Store } from '@ngrx/store';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ChangeMethod, ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common';
import { CellRange, SelectionMode, CellRangeEventArgs, CellEditEndingEventArgs, GroupRow } from '@grapecity/wijmo.grid';
import { WjMenu, WjContextMenu } from '@grapecity/wijmo.angular2.input';
import { WjFlexGrid, WjFlexGridColumn, WjFlexGridCellTemplate } from '@grapecity/wijmo.angular2.grid';
import { of } from 'rxjs';
import { StateService } from "../../application-services/state.service";
import { SpreadsheetComponent } from './spreadsheet.component';
import { InsertColumnComponent } from './insert-column/insert-column.component';
import { UnitCustomEditor, UnitEditorComponent } from './unit-editor/unit-editor.component';
import { ViewState } from './view/view-state';
import { DataEntryMode } from '@hcworkspace/ecui/utils-common';
import { FormulaDto, Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { HttpClientModule } from '@angular/common/http';
import {
  //UiCommonModule, ItemFormCostRowComponent, WbsRowComponent, ItemFormGrandRowComponent, ItemFormItemRowComponent, KeyboardEventKey,
  UiCommonModule,
  KeyboardEventKey,
  ViewTableRowsChangedReason,
  ViewRec,
  ViewGroupRec,
  SuggestionSelection,
  FormulaSearchType,
  ViewColumn,
  ViewColumnInfo,
  ViewGroupEndRow,
  ViewGroupRow,
  ViewInfo,
  ViewRow,
  ViewSettingsDto,
  ColumnOperationData, ColumnInfoOperations, GridOptions, RowHeight, FlexGridUpdatableWrapper
} from '@hcworkspace/ecui/ui-common';
import { FormulaService, FormulaRepository } from '@hcworkspace/ecui/shared/formulas/data-access';
import { FormulasModule } from '@hcworkspace/ecui/shared/formulas/feature';
import { PrintOptionComponent } from './print-option/print-option.component';
import {
  ItemFormCostRowComponent,
  ItemFormGrandRowComponent,
  ItemFormItemRowComponent,
  UserAppSettingManager,
  UserDataModelValue
} from '@hcworkspace/ecui/shared/components';
import { WbsRowComponent } from '../wbs-row/wbs-row';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { createKeyboardEvent } from "libs/ecui/utils-common/src/lib/test/test-helper"
import { SpreadsheetClipboard } from './spreadsheet-clipboard/spreadsheet-clipboard';
import { ColumnPopupComponent } from './column-popup.component';
import { ClipboardInstructionComponent } from './clipboard-instruction/clipboard-instruction.component';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimateAutoCompleteCustomEditor } from "libs/ecui/shared/estimates/feature/src/lib/components/estimate/estimate-autocomplete-custom-editor";
import { UserAppSettingsGridSettings } from 'libs/ecui/shared/components/src/models/user-app-data-model';
import { EffectsModule } from '@ngrx/effects';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';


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
  let view: ViewInfo;
  let viewColumns: ViewColumnInfo[];
  const rectTypeId = 'typeId';

  const licenseFacadeStub = <any>{
    get featureFlagData$() {
      return of({});
    }
  };

  const formulaServiceStub = <any>{
    getFormulas() {
      return of([new FormulaDto()]);
    },
    getById(id: string) {
      return of(new FormulaDto());
    }
  };

  const formulaRepositoryStub = <any>{
    getFormulas() {
      return of([new Formula()]);
    },
    getById(id: string) {
      return of(new Formula());
    }
  };

  const userAppSettingManagerStub = <any>{
    getSettingByKeys(key) {
      return of();
    },

    setSettingByKeys(value, key) {},

    getSettings() {
      return of({});
    },
  };

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({  settings: { Views: new ViewSettingsDto(), dontAskClipboardFF:false } });
      },
      saveUserSettings: () => {}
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
          }
        }),
        HttpClientModule,
        FormulasModule
      ],
      declarations: [
        SpreadsheetComponent,
        InsertColumnComponent,
        UnitEditorComponent,
        PrintOptionComponent,
        ItemFormCostRowComponent,
        WbsRowComponent,
        ItemFormGrandRowComponent,
        WjMenu,
        WjContextMenu,
        WjFlexGrid,
        WjFlexGridColumn,
        WjFlexGridCellTemplate,
        ItemFormItemRowComponent,
        ColumnPopupComponent,
        ClipboardInstructionComponent
      ],
      providers: [
        { provide: Store },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        { provide: LaborEquipDatabasesConfig, useValue: { laborEquipDatabasesURI: "http://localhost:49792/laborequipdatabases" } },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SpreadsheetComponent);
    component = fixture.componentInstance;
    component.viewState = new ViewState();
    //component.commandExecuter = new TestSpreadsheetCommandExecuter('testItems', undefined);

    //const unitEditor = new UnitCustomEditor();
    //unitEditor.dataTypeId = EstimateItem.typeId;
    component.customUnitEditor = { showingDropdown: false } as UnitCustomEditor;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.flexGrid).toBeDefined();
    expect(component.selectionMode).toBe(SelectionMode.MultiRange);
    expect(component.insertColumnModalStyle).toBeDefined();
  });

  it('columnHeaderBackgroundColor', () => {
    setupViewColumns();
    setupRows(3);

    component.flexGrid.select(0, 2);
    fixture.detectChanges();
    expect(component.columnHeaderBackgroundColor(2)).toBe('#DDDDDD');
    expect(component.columnHeaderBackgroundColor(3)).toBe('#EEEEEE');
  });

  it('should edit column', () => {
    setupViewColumns();
    setupRows(3);

    component.editColumnFormat(1);
    expect(component.columnPopup.columnInfo).toBeDefined();

    const data = new ColumnOperationData(ColumnInfoOperations.EditColumnFormat, view.columns[1], 1);
    component.closeColumnModal(data);

    component.editColumnLabel(1);
    data.operation = ColumnInfoOperations.EditColumnLabel;
    component.closeColumnModal(data);
  });

  it('rowHeaderBackgroundColor', () => {
    setupViewColumns();
    setupRows(3);

    component.flexGrid.select(2, 2);
    fixture.detectChanges();
    expect(component.rowHeaderBackgroundColor(2)).toBe('#DDDDDD');
    expect(component.rowHeaderBackgroundColor(1)).toBe('#EEEEEE');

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
      return ({ description: 'Desc' } as any) as ViewGroupRec;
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

  // TODO: Revisit this and others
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
    // Use cmd executer to increase coverage
    /*expect(component.commandExecuter.queryHideColumn(undefined)).toBeTruthy();

        component.commandExecuter.executeHideColumn(2);
        expect(component.viewState.getViewStateColumns().columns[2].hidden).toBe(true);

        expect(component.commandExecuter.queryUnhideColumnLeft(undefined, 3)).toBeTruthy();
        component.unhideColumnLeft(3);
        expect(component.viewState.getViewStateColumns().columns[2].hidden).toBe(false);

        component.commandExecuter.executeHideColumn(2);
        expect(component.commandExecuter.executeUnhideColumnLeft(3)).toBeTruthy();*/
  });

  it('onMouseEnterColumnHeader', () => {
    setupViewColumns();
    const column2 = viewColumns[1];
    component.onMouseEnterColumnHeader(column2.fieldName);
    expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);

    component.onMouseLeaveColumnHeader(column2.fieldName);
    expect(component.hoveringColumnFieldName).toBeFalsy();
  });

  it('is hovering', () => {
    setupViewColumns();
    const column2 = viewColumns[1];
    component.onMouseEnterColumnHeader(column2.fieldName);
    expect(component.hoveringColumnFieldName).toEqual(column2.fieldName);
    expect(component.isHovering(column2.fieldName)).toBeTruthy();
  });

  it('should click menu item', () => {
    const sender = component.ctxMenu;
    component.moreMenuVisible = false;
    const refreshGridSpy = spyOn(component.refreshGrid, 'emit');
    component.initializeGrid();
    component.menuInit(sender);
    expect(component.menu.items).toBeTruthy();
    expect(component.menu.menuItems).toEqual([]);
    expect(refreshGridSpy).toHaveBeenCalled();

    component.menu.onContextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));

    spyOnProperty(sender, 'selectedItem').and.returnValue(component.menu.items[0] as any);
    component.menuItemClicked(sender);
    // component.menu.onKeyDownMenu({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.hideContextMenu();
  });

  it('updateMenuForSelection', () => {
    expect(component.updateMenuForSelection(undefined)).toBeUndefined();

    let subject = new SpreadsheetClipboard();
    const entry = SpreadsheetClipboard.createRowDataEntry(1, new EstimateItem('1','1'));
    subject.addRow(entry);

    const mockSelection = <any>{ isSingleCell: true, isSingleRowSelection: false, isRowSelection: false };
    const mockClipboard = <any>{ containsRowData: true, rowEntries: [1], containsCellData: false, getRows:()=>{ return subject.rowEntries as any}};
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

    //component.updateMenuForTypes('none', 'estimateItems.ClipboardCut');
  });

  xit('should delete the text in edit mode', () => {
    //clipboardDelete won't get called unless there is at least one row of data in the grid and it is selected
    setupViewColumns();
    setupRows(3);
    component.viewState.setSelectionToCell(0, 0);
    component.viewState.setSelectionToRow(0);

    // const clipboardDeleteSpy = spyOn(component, 'clipboardDelete');
    // component.onKeyDownGrid({ key: KeyboardEventKey.Delete } as KeyboardEvent);
    // expect(clipboardDeleteSpy).toHaveBeenCalled();
  });

  it('onKeyUpGrid', () => {
    setupViewColumns();
    setupRows(3);

    component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.End, true, false));

    // Col index/field/editor: 0=code/text, 1=desc, 2=quant, 3=unit/unitCombo, 4=formula/combo, 5=taxable/combo
    component.viewState.setSelectionToCell(0, 4);
    expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.Space))).toBeUndefined();

    component.columnHeaderWasDblClicked();
    const row = component.flexGrid.rows[0] as ViewRow;
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[4]});
    expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.ArrowDown))).toBeUndefined();
    expect(component.onKeyUpGrid(createKeyboardEvent(KeyboardEventKey.ArrowUp))).toBeUndefined();
  });

  describe('onKeyDownGrid', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(SpreadsheetComponent);
      component = fixture.componentInstance;
      component.viewState = new ViewState();

      component.getRowCount = () => 1;
      component.getColumnCount = () => 1;
    });      
    
    it('trivial', () => {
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
      component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[0]});
    })

    // // Col index/field/editor: 0=code/text, 1=desc, 2=quant, 3=unit/unitCombo, 4=formula/combo, 5=taxable/combo
    // it('Ctrl-cvxd', () => {
    //   setupViewColumns();
    //   setupRows(3);
    //   ['c', 'v', 'x', 'd'].forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined());

    //   const row = component.flexGrid.rows[0] as ViewRow;
    //   ['c', 'v', 'x', KeyboardEventKey.Delete].forEach(key => {
    //     component.viewState.setSelectionToCell(0, 1);
    //     component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
    //     expect(component.onKeyDownGrid(createKeyboardEvent(key, true))).toBeUndefined();
    //   });

    //   // queryXXX
    //   spyOn(component, 'queryClipboardCopy').and.returnValue(true);
    //   component.clipboardCopy();

    //   spyOn(component, 'queryClipboardPaste').and.returnValue(true);
    //   component.clipboardPaste();

    //   spyOn(component, 'queryClipboardCut').and.returnValue(true);
    //   component.clipboardCut();

    //   spyOn(component, 'queryClipboardDelete').and.returnValue(true);
    //   component.clipboardDelete();

    //   spyOn(component, 'queryFilldown').and.returnValue(true);
    //   component.filldown();

    //   component.queryRefresh();
    //   spyOn(component, 'queryRefresh').and.returnValue(true);
    //   component.refresh();
    // })

    it("ArrowDown/Up", () => {
      setupViewColumns();
      setupRows(3);

      const row = component.flexGrid.rows[0] as ViewRow;
      [1, 4].forEach(col => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[col]});
        [KeyboardEventKey.ArrowDown, KeyboardEventKey.ArrowUp]
        .forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key))).toBeUndefined());
      })
    })

    it("ArrowRight/Left", () => {
      setupViewColumns();
      setupRows(3);

      const row = component.flexGrid.rows[0] as ViewRow;
      [1, 4].forEach(col => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[col]});
        [KeyboardEventKey.ArrowRight, KeyboardEventKey.ArrowLeft]
        .forEach(key => expect(component.onKeyDownGrid(createKeyboardEvent(key))).toBeUndefined());
      })
    })

    it('Escape/Delete/Tab/Enter', () => {
      setupViewColumns();
      setupRows(3);

      expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Delete))).toBeUndefined();
      const row = component.flexGrid.rows[0] as ViewRow;

      [1, 3, 4, 5].forEach(col => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[col]});
        expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Escape))).toBeUndefined()
      });

      component.viewState.setSelectionToCell(0, 1);
      component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
      expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Tab))).toBeUndefined();

      [1, 5].forEach(col => {
        component.viewState.setSelectionToCell(0, col);
        component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[col]});
        expect(component.onKeyDownGrid(createKeyboardEvent(KeyboardEventKey.Enter))).toBeUndefined()
      });
    })

    it('F2/others', () => {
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

      // spyOn(component, 'isAssemblyRowFormulaCell').and.returnValue(true);
      expect(component.onKeyDownGrid(createKeyboardEvent('F2'))).toBeUndefined();
    })
  })

  // Test coverage for now; testing row CRUD is more like integration test, w/ various underlying parts, all leading to the GRID!
  describe('Row management', () => {
    it('rowHeaderClicked', () => {
      setupViewColumns();

      // Simulate view w/ group row
      const rows = [];
      const groupRow = new ViewGroupRow({ id: '1' });
      expect(groupRow.isGroupRow).toBeTruthy();
      expect(groupRow.isCollapsableGroupRow).toBeTruthy();

      // else path
      // const rowHeaderClickedSpy = spyOn(component.rowHeaderClicked,'emit');
      // component.rowHeaderWasClicked(undefined, groupRow);
      // expect(rowHeaderClickedSpy).toHaveBeenCalled();

      groupRow.groupFooterRow = new ViewGroupEndRow();
      groupRow.toggleCollapsed();
      expect(groupRow.groupFooterRow.visible).toBeTruthy();

      rows.push(groupRow);
      rows.push(new ViewRow());

      // Can't call setupRows since it ignores ViewGroupRow
      component.flexGrid.rows.beginUpdate();
      rows.forEach(row => component.flexGrid.rows.push(row));
      component.flexGrid.rows.endUpdate();
      fixture.detectChanges();

      expect(component.flexGrid.rows.length > 0).toBeTruthy();

      component.rowHeaderWasClicked(undefined, undefined);
      component.rowHeaderWasClicked(undefined, rows[0]);
      expect(groupRow.isCollapsed).toBeTruthy();

      component.rowHeaderWasClicked(undefined, rows[0]);
      expect(groupRow.isCollapsed).toBeFalsy();

      groupRow.groupFooterRow = undefined;
      groupRow.toggleCollapsed();
    });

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
        rectypeId: 'typeId'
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
        afterPrintFunc: (dataItem: any): void => {}
      };

      component.onPrintClose(undefined);
      component.onPrintClose({ showGridlines: false, indentLevels: false, includeGrandTotal: false, useSpreadsheetColors: false});

      component.print(name, functors);
      component.onPrintClose({ showGridlines: false, indentLevels: false, includeGrandTotal: false, useSpreadsheetColors: false});

      component.print(name, functors);
      component.onPrintClose({ showGridlines: true, indentLevels: false, includeGrandTotal: false, useSpreadsheetColors: false});

      component.helper.export(name, functors);
      component.helper.export(name);
      //TODO: need to improve coverage to add expect
    });

    it('should work w/ banner', () => {
      expect(component).toBeDefined();
      component.handleClipboard();
      component.showClipboardModal();
      component.onClipboardClose(false);
      component.ngOnDestroy();
    });

    it('clickCell', () => {
      setupViewColumns();
      const numRows = 3;
      setupRows(numRows);

      component.flexGrid.select(0, 3);
      expect(component.flexGrid.selection.isSingleCell).toBeTruthy();

      const event = { preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent;
      const spy = spyOn(event, 'preventDefault');

      component.clickCell(event, { row: { index: 0 } as ViewRow, col: { index: 3 } as ViewColumn });
      expect(spy).toHaveBeenCalled();

      // else path
      component.flexGrid.select(new CellRange(0, 0, 0, 3));
      component.clickCell(event, { row: { index: 0 } as ViewRow, col: { index: 3 } as ViewColumn });
    });
  });

  it('showInsertColumnModal', () => {
    const spy1 = spyOn(component.insertColumnModal, 'show');
    component.showInsertColumnModal();
    expect(spy1).toHaveBeenCalled();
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
    column4.dataEntryMode = DataEntryMode.UnitComboBox;

    const column5 = new ViewColumnInfo('formulaId', 'Formula', DataType.String);
    column5.dataEntryMode = DataEntryMode.ComboBox;
    column5.valueToTextMap = [{value: 'f1', text: 'Formula1'}];
    column5.valueToTextMap.push({value: 'f2', text: 'Formula2'}, {value: 'f3', text: 'Formula3'});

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
      ei.taxable = (i % 2) === 1;
      estimateItems.push(ei);
    }
    return estimateItems;
  }

  function setupRows(numRows: number) {
    const estimateItems = setupItems(numRows);

    component.flexGrid.rows.beginUpdate();
    component.flexGrid.rows.clear();

    estimateItems.forEach(ei => component.flexGrid.rows.push(new ViewRow(ei)));
    component.flexGrid.rows.push(ViewRow.createEmptyBottomRow());

    for (let rowIndex = numRows + 1; rowIndex < component.gridWrapper.numberOfPaddingRows; ++rowIndex) {
      component.flexGrid.rows.push(ViewRow.createPaddingRow());
    }

    component.flexGrid.rows.endUpdate();
    //component.viewState.viewRecManager.setViewRecs(estimateItems);

    component.flexGrid.columnFooters.rows.beginUpdate();
    component.flexGrid.columnFooters.rows.clear();
    component.flexGrid.columnFooters.rows.push(new ViewGroupRow({ id: '1' }));
    component.flexGrid.columnFooters.rows.endUpdate();

    fixture.detectChanges();
  }

  // it('onMoreClicked', () => {
  //   setupViewColumns();
  //   const numRows = 3;
  //   setupRows(numRows);
  //   component.flexGrid.selection = new CellRange(0, 2, 0, 2);
  //   component.flexGrid.selection.row = 0;
  //   component.isChoosable = (item: object,  fieldName: string)=> true
  //   component.getChooseBoxData = (item: object, fieldName: string, value: any) => new ChooseBoxData();
  //   const column = component.gridColumns[2];
  //   column.fieldName = 'column';

  //   component.onContextMenu(1);
  //   component.onDoubleClickGrid({ preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent);
  //   expect(component.chooseBox).toBeDefined();
  // });

  it('should setGridOptions', () => {
    const gridOptions = new GridOptions();

    gridOptions.rowHeight = RowHeight.tall;     
    component.setGridOptions(gridOptions);
    gridOptions.rowHeight = RowHeight.medium;     
    component.setGridOptions(gridOptions);
    gridOptions.rowHeight = RowHeight.thin;     
    component.setGridOptions(gridOptions);

    expect(component.getGridOptions().rowHeight).toBe(RowHeight.thin);
  });
  

  it('unhideColumnLeft', () => {
    component.onMoreClicked({ preventDefault: () => {}, stopPropagation: () => {} } as MouseEvent);
    expect(component.unhideColumnLeft(1)).toEqual(-1);
  });

  it('unhideColumnRight', () => {
    expect(component.unhideColumnRight(1)).toEqual(-1);
    // Cover for contextMenu
    spyOn(component.flexGrid, 'hitTest').and.returnValue(<any>{panel: {}} as any);
    component.contextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));
  });

  it('getFormattedGridFooterText', () => {
    const column1 = new ViewColumnInfo('code', 'Code', DataType.String);
    expect(component.getFormattedGridFooterText(component.flexGrid.rows[0], column1)).toBeFalsy();

    // else path
    component.viewState = undefined;
    expect(component.gridColumns.length).toBe(0);
    component.getFormattedGridFooterText(component.flexGrid.rows[0], column1);

    // Cover for contextMenu
    spyOn(component.flexGrid, 'hitTest').and.returnValue(<any>{} as any);
    component.contextMenu(new PointerEvent('contextmenu', { clientX: 10, clientY: 10 }));
  });

  it('should work w/ autocomplete', () => {
    let provider = component.autoCompleteSearchProvider;
    expect(provider).toBeUndefined();

    let logic = component.autoCompleteTextInputLogic;
    expect(logic).toBeUndefined();

    let placeholder = component.autoCompletePlaceholder;
    expect(placeholder).toBeFalsy();

    let disabled = component.autoCompleteDisabled;
    expect(disabled).toBeFalsy();

    const estimateAutoCompleteCustomEditor = new EstimateAutoCompleteCustomEditor((a,b,c,d) => component.viewState.applyUserChange(a as ViewRec,b,c,d), undefined);
    component.customAutoCompleteEditor = estimateAutoCompleteCustomEditor;
    const save = component.getSelectedColumnInfo;
    component.getSelectedColumnInfo = () => {return {fieldName: "formulaId"} as ColumnInfo};

    provider = component.autoCompleteSearchProvider;
    expect(provider).toBeTruthy();

    logic = component.autoCompleteTextInputLogic;
    expect(logic).toBeTruthy();

    placeholder = component.autoCompletePlaceholder;
    expect(placeholder).toBeTruthy();

    disabled = component.autoCompleteDisabled;
    expect(disabled).toBeFalsy();

    component.getSelectedColumnInfo = () => {return undefined as ColumnInfo};

    provider = component.autoCompleteSearchProvider;
    expect(provider).toBeFalsy();

    logic = component.autoCompleteTextInputLogic;
    expect(logic).toBeFalsy();

    placeholder = component.autoCompletePlaceholder;
    expect(placeholder).toBeFalsy();

    disabled = component.autoCompleteDisabled;
    expect(disabled).toBeFalsy();

    component.getSelectedColumnInfo = save; 

  });

  it('should work w/ formulas', () => {
    const estimateAutoCompleteCustomEditor = new EstimateAutoCompleteCustomEditor((a,b,c,d) => component.viewState.applyUserChange(a as ViewRec,b,c,d), undefined);

    component.customAutoCompleteEditor = estimateAutoCompleteCustomEditor;

    const formulas = [new Formula(), new Formula()];
    formulas[0].name = 'F2'
    formulas[1].name = 'F1';
    spyOn(TestBed.inject(FormulaRepository), 'getFormulas').and.returnValue(of(formulas) as any);
    component.ngOnInit();

    setupViewColumns();
    setupRows(3);
    component.viewState.setSelectionToCell(0, 4);

    // Reset formulas
    const formula = new Formula();
    formula.id = 'Formula1';
    formula.name = 'Formula1';

    estimateAutoCompleteCustomEditor.setFormulas([formula]);
    // component.formulas = [formula];
    // component.formulaSearchProvider.setItems(component.formulas);

    // onFormulaEntered
    component.onAutoCompleteEntered('');

    const formulaLogic = estimateAutoCompleteCustomEditor.getTextLogic("formulaName");
    formulaLogic.value = 'none';
    component.onAutoCompleteEntered('');
    expect(formulaLogic.hasError).toBeTruthy();

    formulaLogic.value = formula.name;
    formulaLogic.errorCode = '';
    component.onAutoCompleteEntered('');
    expect(formulaLogic.hasError).toBeFalsy();

    // onFormulaSelected
    const selected = new SuggestionSelection();
    selected.suggestion = new FormulaSearchType(formula, formula.name);
    component.onAutoCompleteSelected(selected);

    component.onAutoCompleteDropdownChanged(true);

    // dblClickCell 0, 4 to bring up FE
    component.dblClickCell(undefined, { row: { index: 0 } as ViewRow, col: { index: 4 } as ViewColumn });
    formula.id = 'f1';
    component.onAutoCompleteDropdownChanged(false);
  });

  it('code coverage for ViewState/FlexGridUpdatableWrapper', () => {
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
    grid.onResizedColumn({ col: 0 } as CellRangeEventArgs);

    const rngEvt = new CellRangeEventArgs(grid.cells, new CellRange(0, 1));
    grid.onSelectionChanging(rngEvt);
    grid.onSelectionChanged(rngEvt);
    state.getSelectedCellIndexes();
    grid.addEventListener(new EventTarget() ,'mousemove', (evt) => {});

    state.setSelectionToRow(0);
    state.getActiveViewRec();
    state.getRowAtIndex(0);

    const item = wrapper.currentItem;
    wrapper.isCurrentGridItem(EstimateItem.typeId, item.id);
    //wrapper.currentItem = item;
    state.notifyFieldChanged(component.flexGrid.rows[0].dataItem, undefined, 'code', ChangeMethod.Unknown);

    state.setSelectionToRows(0, 1);
    wrapper.getSelectedRowIndexes();
    state.deleteSelection();

    wrapper.setSelectionToColumn(0);
    state.getSelectedColumnIndexes();

    // setFrozenColumn doesn't change frozenColumns from undefined to 1, and detectChanges doesn't help
    //fixture.detectChanges();
    state.refreshGrid(ViewTableRowsChangedReason.refresh);
    state.viewStateColumns.setFrozenColumnByFieldName("");
    state.viewStateColumns.getFrozenColumnFieldName();
    state.viewStateColumns.removeColumns([3, 0]);

    grid.onBeginningEdit(rngEvt);
    grid.onCellEditEnding({ cancel: false, row: 0, col: 0 } as CellEditEndingEventArgs);
    grid.onCellEditEnded(rngEvt);

    state.updateRows([new ViewRow({ id: '1' })]);
    wrapper.updateFooterRow(new ViewRow());

    state.setFooterDescriptionOrName('footer');
    state.clearGridRows();

    spyOn(state, 'updateRows').and.throwError('error');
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

    estimateItems.forEach(ei => {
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

  it('Change cells', () => {
    setupViewColumns();
    setupRows(3);

    component.columnHeaderWasDblClicked();
    component.viewState.setSelectionToCell(0, 1);
    //component.onDoubleClickGrid(undefined);

    let row = component.flexGrid.rows[0] as ViewRow;
    viewColumns[0].locked = true;
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[0]});

    viewColumns[0].readOnly = true;
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[0]});

    viewColumns[0].locked = viewColumns[0].readOnly = false;

    // description
    component.viewState.setSelectionToCell(0, 1);
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
    component.initTextEditor(document.createElement('input'), 'left', 'text');
    fixture.detectChanges();
    component.onTextInputChange();
    component.onTextInputBlur();

    // formula
    component.getCustomDroplistSelectedValue(row, viewColumns[4])
    component.viewState.setSelectionToCell(0, 4);
    component.autoCompleteCellTextColor(0, 1);
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[4]});
    component.initCustomEditor(document.createElement('input'), true);
    component.onCustomDroplistChanged('f1');
    component.initCustomEditor(document.createElement('input'), false);

    spyOn(component, 'isAssemblyRow').and.returnValue(true as any);
    component.autoCompleteCellTextColor(0, 1);

    // taxable
    component.viewState.setSelectionToCell(0, 5);
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[5]});
    fixture.detectChanges();
    component.onBooleanChanged('false');
    // Don't test fieldName's value since it uses DefaultViewRecManager which doesn't change value!
    expect(row.dataItem['taxable']).toBeDefined();

    // else path
    component.onCustomDroplistChanged('f0');  // id not found
    component.flexGrid.rows[0].dataItem = undefined;  // item undef
    component.viewState.setSelectionToCell(0, 5);
    //component.updateItemFormula('Formula1', ChangeMethod.CellPaste);
    component.onBooleanChanged('false');
    component.updateItemFromDroplist(undefined);

    component.viewState.setSelectionToCell(0, 1);
    component.dblClickCell(undefined, {row: row, col: component.flexGrid.columns[1]});
    component.onTextInputChange();

    component.flexGrid.rows[3] = new GroupRow({ id: '1' });  // group row
    component.viewState.setSelectionToCell(3, 5);
    //component.updateItemFormula('Formula1', ChangeMethod.CellPaste);
    component.onBooleanChanged('false');
    component.updateItemFromDroplist(undefined);
    component.viewState.setSelectionToCell(3, 1);
    component.onTextInputChange();

    component.createDroplistSourceColumnInfo(viewColumns[0]);

    const spy = spyOn(component.columnModal, 'show');
    component.onTextInputKeydown(createKeyboardEvent('c', true, false));
    component.editColumnLabel(1);
    component.editColumnFormat(1);

    expect(spy).toHaveBeenCalled();
  });

  it('should get userAppData Settings', ()=> {
    const userDataModelValue = {} as UserDataModelValue;
    let gridOptions = new GridOptions();
    gridOptions.rowHeight = RowHeight.medium;    

    const service: UserAppSettingManager = TestBed.inject(UserAppSettingManager);
    const serviceSpyOn = spyOn(service, 'getSettings');  
    userDataModelValue.gridSettings = { gridOptions };
    serviceSpyOn.and.returnValue(of(userDataModelValue));

    component.ngOnInit();
    expect(serviceSpyOn).toHaveBeenCalled();
  }); 

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
