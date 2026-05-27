import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TableComponent } from './table.component';
import { ButtonTypes } from './button-types';
import { TableGetRowInfo } from './table-get-row-info';
import { TableValidateInputField } from './table-validate-input-field';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SectionHeaderComponent } from '../section-header/section-header.component';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { RouterTestingModule } from '@angular/router/testing';
import { MoreKeys } from '../more-menu/more-menu.component';
import { KeyboardEventKey } from '../common/keyboard';
import { ColumnInfo, DataType, ValueToText } from '@hcworkspace/ecui/utils-common-model';
import { FindState } from '../find/find-state';
import { ViewColumnInfo } from '../../view/view-column-info';
import { PrimaryButtonComponent } from '../buttons/primary-button/primary-button.component';
import { TextInputLogic } from '../textinput/logic/text-input-logic';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  // Mock canvas context with measureText
  const mockMeasureText = jest.fn().mockReturnValue({ width: 10 });
  const mockGetContext = jest.fn().mockReturnValue({ measureText: mockMeasureText });

  // Create a real canvas element but mock its getContext method
  const canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'getContext', {
    value: mockGetContext
  });

  // Mock document.createElement only for canvas
  const originalCreateElement = document.createElement;
  document.createElement = function(tagName: string): HTMLElement {
    if (tagName === 'canvas') {
      return canvas;
    }
    return originalCreateElement.call(document, tagName);
  };

  const eventStub = <any>{
    stopPropagation: () => {},
    stopImmediatePropagation: () => {},
    preventDefault: () => {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return ""
    },
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TableComponent, SectionHeaderComponent, PrimaryButtonComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, RouterTestingModule
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Event, useFactory: () => eventStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    component.menuItems = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('loadButtonMenu', () => {
    it('should load button menu', () => {
      component.setAddOptions = undefined;

      component.buttonType = ButtonTypes.Dropdown;
      const valueToText = new ValueToText('123', 'string');
      component.setAddOptions = [valueToText];
      component.loadButtonMenu([]);

      component.loadButtonMenu([valueToText]);
      expect(component.menuItems.length).toBeGreaterThan(0);

      // Else part

      component.setAddOptions = [new ValueToText('', '')];
      component.loadButtonMenu([valueToText]);
      expect(component.menuItems.length).toBe(1);
      component.buttonType = ButtonTypes.Primary;
      component.loadButtonMenu([valueToText]);
      expect(component.menuItems.length).toBe(0);
    });
  });

  describe('setRowCollection', () => {
    it('should have inputs for column headers and row collections', () => {
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];
      component.setRowCollection = [rowData];
      component.setSelectedRow = rowData;
      expect(component.isSelectedRow(rowData)).toBeTruthy();

      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      component.setColumnInfos = [];
      component.setColumnInfos = [colData];
      expect(component.columnInfos).toBeDefined();
    });
  });

  describe('newEntry', () => {
    it('should emit new entry row type', () => {
      const spy = jest.spyOn(component.newEntryEvent, 'emit');
      component.newEntry('row type');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('dropRow', () => {
    it('on dropping Row', () => {
      let item = { id : '3' };

      component.columnHeadersLogic.rows = [];
      component.columnHeadersLogic.rows.push(item);

      item = { id : '4' };
      component.columnHeadersLogic.rows.push(item);
      const spy = jest.spyOn(component.onRowOrderChange, 'emit');

      component.dropRow({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<{id: string}[]>);
      expect(component.columnHeadersLogic.rows.length).toBe(2);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onRowKeyUp', () => {
    it('on Row Click', () => {
      component.onRowKeyUp({ key: 'Tab' } as KeyboardEvent, undefined);
      expect(component.columnHeadersLogic.rows.length).toBe(0);

      let item = { id : '3' };
      component.columnHeadersLogic.rows = [];
      component.columnHeadersLogic.rows.push(item);

      item = { id : '4' };
      component.columnHeadersLogic.rows.push(item);
      component.onRowKeyUp({ key: KeyboardEventKey.Escape, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent, item);
      expect(component.columnHeadersLogic.rows.length).toBe(2);
    });
  });

  describe('onMoreMenu', () => {
    it('click delete more menu item', () => {
      component.onMoreMenu('Undefined', undefined);

      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onMoreMenu(MoreKeys.Delete, undefined);
      expect(spy).toHaveBeenCalled();
    });

    it('click duplicate more menu item', () => {
      component.onMoreMenu('Undefined', undefined);
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onMoreMenu(MoreKeys.Duplicate, undefined);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('getMoremenuVisible', () => {
    it('should get moremenu visible', () => {
      const item = {id: ""};
      expect(component.getMoremenuVisible(item)).toBeTruthy();

      const data: { hideToggle: boolean; disableToggle: boolean; toggleIsOn: boolean } = {
        hideToggle: false,
        disableToggle: false,
        toggleIsOn: false
      };
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getToggleInfo = () => data;
      expect(component.getRowInfo.getToggleInfo(item).disableToggle).toBeFalsy();
      expect(component.getRowInfo.getToggleInfo(item).hideToggle).toBeFalsy();
      expect(component.getRowInfo.getToggleInfo(item).toggleIsOn).toBeFalsy();
      expect(component.getMoremenuVisible(item)).toBeTruthy();
    });
  });

  describe('getFieldValue', () => {
    it('should get field value', () => {
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      expect(component.isIconColumn(colData)).toBeFalsy();
      expect(component.getIconColor({})).toEqual('');
      component.getColumnIconName({}, colData);

      colData.displayAsIcon = true;

      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getIconInfo = () => undefined;
      component.getColumnIconName({}, colData);
      expect(component.getIconColor({})).toEqual('');

      const data: { iconName: string; iconColor: string } = { iconName: 'check', iconColor: 'error' };
      component.getColumnIconName({}, colData);
      expect(component.getIconColor({})).toEqual('');

      component.getRowInfo.getIconInfo = () => data;
      expect(component.getIconColor({})).toEqual('error');

      component.getRowInfo.getFieldValue = ({}, fieldName: 'feildName') => {};
      component.getColumnIconName({}, colData);
      expect(component.isIconColumn(colData)).toBeTruthy();
      component.getRowInfo.getFieldValue = undefined;
      expect(component.getFormattedFieldText({}, colData)).toBe('');

      colData.valueToTextMap = [];
      expect(component.getFormattedFieldText({}, colData)).toBe('');

      component.getRowInfo.getFieldValue = () => {
        return true;
      };
      expect(component.getFieldValue({}, '')).toBeTruthy();
    });
  });

  describe('toggleClicked', () => {
    it('Toggle Switch', () => {
      const item = {
        id: 'Dummy',
        totalsPageItem: { active: false }
      };
      component.columnHeadersLogic.rows = [];
      component.columnHeadersLogic.rows.push(item);
      component.toggleClicked(item);

      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getToggleInfo = () => ({ hideToggle: true, disableToggle: false, toggleIsOn: true });
      component.toggleClicked(item);

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: true });
      component.columnHeadersLogic.rows[0].totalsPageItem.active = true;
      component.toggleClicked(item);
      expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: false });
      component.toggleClicked(item);
      expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();
    });
  });

  describe('isDraggable', () => {
    it('is row Draggable', () => {
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];
      component.setRowCollection = [rowData];

      expect(component.isDraggable(1)).toBeFalsy();

      const data: { isRowToDrag: boolean } = { isRowToDrag: true };
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getDragDropInfo = () => data;
      expect(component.isDraggable(0)).toBeTruthy();
    });
  });

  describe('getDragCursor', () => {
    it('get Cursor position to show grab icon', () => {
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];
      component.setRowCollection = [rowData];

      expect(component.getDragCursor(1)).toBe('move');

      component.getRowInfo = new TableGetRowInfo();
      const data: { isRowToDrag: boolean } = { isRowToDrag: true };
      component.getRowInfo.getDragDropInfo = () => data;
      expect(component.getDragCursor(0)).toBe('move');

      const info: { isRowToDrag: boolean } = { isRowToDrag: false };
      component.getRowInfo.getDragDropInfo = () => info;
      expect(component.getDragCursor(0)).toBeFalsy();
    });
  });

  describe('bkgdColor', () => {
    it('get row display info', () => {
      expect(component.bkgdColor(1)).toBe('');

      const data: { bkgdColor: string } = { bkgdColor: '#000000' };
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getDisplayInfo = () => data;
      expect(component.bkgdColor(1)).toBe('#000000');

      const info: { bkgdColor: string } = undefined;
      component.getRowInfo.getDisplayInfo = () => info;
      expect(component.bkgdColor(1)).toBe('');
    });
  });

  describe('getToggleState', () => {
    it('get Toggle State, Toggle Disabled and Toggle Visible', () => {
      const row = { id: 'DummyId' };
      expect(component.getToggleState(row)).toBeFalsy();
      expect(component.getToggleVisible(row)).toBeFalsy();
      expect(component.getToggleDisabled(row)).toBeFalsy();

      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: true, toggleIsOn: true });
      expect(component.getToggleState(row)).toBeTruthy();
      expect(component.getToggleVisible(row)).toBeTruthy();
      expect(component.getToggleDisabled(row)).toBeTruthy();
    });
  });

  describe('rowNumberColumnWidth', () => {
    it('To cover get functions', () => {
      expect(component.rowNumberColumnWidth).toBeGreaterThan(0);
      expect(parseInt(component.rowNumberColumnWidthPx)).toBeGreaterThan(0);
      expect(component.rowToggleColumnWidthPx).toEqual('13');
      expect(component.rowCollection).toEqual([]);
    });
  });

  describe('initializeSortHeader', () => {
    it('initializeSortHeader', () => { // COVERAGE_ONLY
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];

      component.initializeSortHeader();
      expect(component.rowCollection.length).toBe(0);

      component.setRowCollection = [rowData];
      component.initializeSortHeader();
      expect(component.rowCollection.length).toBe(1);

      const colData: ColumnInfo = new ViewColumnInfo("data", 'A B C', DataType.String, 20);
      component.setColumnInfos = [];

      component.initializeSortHeader();
      expect(component.columnInfos.length).toBe(0);

      component.initializeSortHeader();
      component.setColumnInfos = [colData];
      expect(component.columnInfos.length).toBe(1);

      component.initializeSortHeader();
      expect(component.columnInfos.length).toBe(1);
    });

    it('initializeSortHeader (caller)', () => { // COVERAGE_ONLY
      component.columnInfos = [];
      component.initialSortFieldName = "1";
      component.initializeSortHeader();
      component.initializeSortHeader(true);
    });
  });

  describe('initializeTextInputRows', () => {
    it('initializeTextInputRows', () => {
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];

      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(0);

      component.setRowCollection = [rowData];
      component.textInputFieldNames = ["data"];
      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(1);

      const colData: ColumnInfo = new ViewColumnInfo("data", 'A B C', DataType.String, 20);
      component.setColumnInfos = [];

      component.textInputFieldNames = ["data"];
      component.initializeTextInputRows();
      expect(component.columnInfos.length).toBe(0);

      component.initializeTextInputRows();
      component.setColumnInfos = [colData];
      expect(component.columnInfos.length).toBe(1);

      component.initializeTextInputRows();
      expect(component.columnInfos.length).toBe(1);
    });
  });

  describe('textColumnMaxLength', () => {
    it('textInputFieldNames', () => {
      const rowData = { id: "1", data: 'abc' };
      component.setRowCollection = [];

      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(0);
      expect(component.textColumnMaxLength(0)).toBe(undefined);

      component.setRowCollection = [rowData];
      component.textInputFieldNames = ["data"];
      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(1);
      expect(component.textColumnMaxLength(0)).toBe(undefined);

      const colData: ColumnInfo = new ViewColumnInfo("data", 'A B C', DataType.String, 20);
      component.setColumnInfos = [];

      component.textInputFieldNames = ["data"];
      component.initializeTextInputRows();
      expect(component.columnInfos.length).toBe(0);

      component.initializeTextInputRows();
      component.setColumnInfos = [colData];
      expect(component.columnInfos.length).toBe(1);
      expect(component.textColumnMaxLength(0)).toBe(undefined);

      component.initializeTextInputRows();
      expect(component.columnInfos.length).toBe(1);
    });
  });

  describe('getTextInputId', () => {
    it('getTextInputId', () => {
      const rowData = { id: "xyz", data: 'abc' };
      component.setRowCollection = [rowData];

      let id = component.getTextInputId(0, 1);
      expect(id).toBe("text-input-rowid-xyz-columnIndex-1");
    });
  });

  describe('textInputEditComplete', () => {
    it('textInputEditComplete', () => { // COVERAGE_ONLY
      const rowData = { id: "xyz", data: 'abc', dataLogic: new TextInputLogic() };
      const colData: ColumnInfo = new ViewColumnInfo("data", 'Data', DataType.String, 20);
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ["data"];
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();

      component.textInputEditComplete({} as Event, 0, 0);
      component.validateInputField = new TableValidateInputField();

      let error = { errorCode: "", errorArgs: {}};
      component.validateInputField.testChangedValue = (item: object, fieldName: string, newValue: "def") => {
        return error;
      };

      component.textInputEditComplete({} as Event, 0, 0);

      error = { errorCode: "oops", errorArgs: {}};
      component.textInputEditComplete({} as Event, 0, 0);
    });
  });

  describe('isDisabledRow', () => {
    it('isDisabledRow', () => {
      const spy = jest.spyOn(component.isRowHasError, 'emit');
      const rowData = { id: "xyz", data: 'abc', dataLogic: new TextInputLogic() };
      const colData: ColumnInfo = new ViewColumnInfo("data", 'Data', DataType.String, 20);
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ["data"];
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();

      let result = component.isDisabledRow(0);
      expect(result).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('textInputFocus', () => {
    it('focusOnTextInput', () => {
      component.focusOnTextInput = false;
      component.textInputFocus(0, 0);
      expect(component.focusOnTextInput).toBeTruthy();
      component.textInputFocusOut(0, 0);
      expect(component.focusOnTextInput).toBeFalsy();
    });
  });

  describe('textColumnPlaceholder', () => {
    it('textColumnPlaceholder', () => {
      let result = component.textColumnPlaceholder(0);
      if (component.translation && component.columnInfos) {
        expect(result).toBeTruthy();
      } else {
        expect(result).toBeFalsy();
      }
    });
  });

  describe('isTextColumn', () => {
    it('isTextColumn', () => {
      const colData: ColumnInfo = new ViewColumnInfo("data", 'A B C', DataType.String, 20);

      component.setColumnInfos = [colData];
      let result = component.isTextColumn(colData);
      expect(result).toBeTruthy();

      component.setTextInputFieldNames = ["data"];
      result = component.isTextColumn(colData);
      expect(result).toBeFalsy();
    });
  });

  describe('onRowClick', () => {
    it('onRowClick', () => {
      const row = { id: "1"};
      const event: Event = new MouseEvent("click");
      const spy = jest.spyOn(component.rowClick, 'emit');
      const index = 1;
      component.onRowClick(event, row, index, 0);
      expect(component.isDisabledRow(index)).toBe(false);
      component.notDraggable = true;
      component.disabled = true;
      component.onRowClick(event, row, index, 0);
      expect(spy).toHaveBeenCalled();
      expect(component.isDisabledRow(index)).toBe(true);
    });
  });

  describe('onDoubleClick', () => {
    it('onDoubleClick', () => {
      const row = { id: "1"};
      const event: Event = new MouseEvent("click");
      const spy = jest.spyOn(component.rowDoubleClick, 'emit');
      const index = 1;
      component.onDoubleClick(event, row, index, 0);
      expect(component.isDisabledRow(index)).toBe(false);
      component.notDraggable = true;
      component.disabled = true;
      component.onDoubleClick(event, row, index, 0);
      expect(spy).toHaveBeenCalled();
      expect(component.isDisabledRow(index)).toBe(true);
    });
  });

  describe('onClickTableDiv', () => {
    it('onClickTableDiv', () => {
      const event: Event = new MouseEvent("click");
      const spy = jest.spyOn(component.nonRowClick, 'emit');
      component.onClickTableDiv(event);
      expect(spy).toHaveBeenCalled();
      component.nonRowClick = undefined;
      component.onClickTableDiv(event);
    });
  });

  describe('onRowKeyDown', () => {
    it('onRowKeyDown1', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: "f", ctrlKey: true});
      component.findState = new FindState(undefined);
      const spy = jest.spyOn(component.findState, 'setFocusToTextInput');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onRowKeyDown2', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Enter});
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.focusOnTextInput = true;
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('onRowKeyDown3', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onRowKeyDown4', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Enter});
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onRowKeyDown5', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Delete});
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onRowKeyDown6-up', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.ArrowUp});
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onRowKeyDown6-down', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.ArrowDown});
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyPress', () => {
    it('onKeyPress1', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
      const spy = jest.spyOn(event, 'preventDefault');
      component.focusOnTextInput = false;
      component.onKeyPress(event);
      expect(spy).toHaveBeenCalled();
    });

    it('onKeyPress2', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
      const spy = jest.spyOn(event, 'preventDefault');
      component.focusOnTextInput = true;
      component.onKeyPress(event);
      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('setInitialSortFieldName', () => {
    it('setInitialSortFieldName', () => { // COVERAGE_ONLY
      component.setInitialSortFieldName = "test";
      component.setInitialSortFieldName = undefined;
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});