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
import { DropdownItem } from '../bs-dropdown/base-dropdown/dropdown-item';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  // Mock canvas context with measureText
  const mockMeasureText = jest.fn().mockReturnValue({ width: 10 });
  const mockGetContext = jest.fn().mockReturnValue({ measureText: mockMeasureText });

  // Create a real canvas element but mock its getContext method
  const canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'getContext', {
    value: mockGetContext,
  });

  // Mock document.createElement only for canvas
  const originalCreateElement = document.createElement;
  document.createElement = function (tagName: string): HTMLElement {
    if (tagName === 'canvas') {
      return canvas;
    }
    return originalCreateElement.call(document, tagName);
  };

  const eventStub = <any>{
    stopPropagation: () => {},
    stopImmediatePropagation: () => {},
    preventDefault: () => {},
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {
      return '';
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TableComponent,
        SectionHeaderComponent,
        PrimaryButtonComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Event, useFactory: () => eventStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    mockMeasureText.mockReturnValue({ width: 10 });
    mockGetContext.mockReturnValue({ measureText: mockMeasureText });
    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    component.menuItems = [];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it('should default smallTable to false when not explicitly set', () => {
      expect(component.smallTable).toBe(false);
    });
  });

  describe('loadButtonMenu', () => {
    it('should populate menuItems with matching options when buttonType is Dropdown and options have non-empty text', () => {
      component.buttonType = ButtonTypes.Dropdown;
      const valueToText = new ValueToText('123', 'string');

      component.loadButtonMenu([valueToText]);
      expect(component.menuItems.length).toBe(1);
      expect(component.menuItems[0].text).toBe('string');
    });

    it('should leave menuItems empty when loadButtonMenu is called with empty options array', () => {
      component.buttonType = ButtonTypes.Dropdown;
      component.loadButtonMenu([]);
      expect(component.menuItems.length).toBe(0);
    });

    it('should exclude options with empty text from menuItems when buttonType is Dropdown', () => {
      component.buttonType = ButtonTypes.Dropdown;
      const valueToText = new ValueToText('123', 'string');
      component.loadButtonMenu([valueToText, new ValueToText('', '')]);
      expect(component.menuItems.length).toBe(1);
    });

    it('should leave menuItems empty when buttonType is not Dropdown', () => {
      component.buttonType = ButtonTypes.Primary;
      const valueToText = new ValueToText('123', 'string');
      component.loadButtonMenu([valueToText]);
      expect(component.menuItems.length).toBe(0);
    });

    it('should emit newEntryEvent with option value when a dropdown menu item action is invoked', () => {
      component.buttonType = ButtonTypes.Dropdown;
      const valueToText = new ValueToText('myValue', 'My Label');
      component.loadButtonMenu([valueToText]);
      const spy = jest.spyOn(component.newEntryEvent, 'emit');
      component.menuItems[0].action();
      expect(spy).toHaveBeenCalledWith('myValue');
    });
  });

  describe('setRowCollection', () => {
    it('should update rowCollection and reflect selectedRow when row is set', () => {
      const rowData = { id: '1', data: 'abc' };
      component.setRowCollection = [];
      expect(component.rowCollection.length).toBe(0);

      component.setRowCollection = [rowData];
      expect(component.rowCollection.length).toBe(1);
      expect(component.rowCollection[0]).toBe(rowData);

      component.setSelectedRow = rowData;
      expect(component.isSelectedRow(rowData)).toBeTruthy();
    });

    it('should update columnInfos when column info array is set', () => {
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      component.setColumnInfos = [];
      expect(component.columnInfos.length).toBe(0);

      component.setColumnInfos = [colData];
      expect(component.columnInfos.length).toBe(1);
      expect(component.columnInfos[0]).toBe(colData);
    });
  });

  describe('newEntry', () => {
    it('should emit newEntryEvent with the provided row type when newEntry is called', () => {
      const spy = jest.spyOn(component.newEntryEvent, 'emit');
      component.newEntry('row type');
      expect(spy).toHaveBeenCalledWith('row type');
    });
  });

  describe('dropRow', () => {
    it('should reorder rows and emit onRowOrderChange with indices when row is dropped', () => {
      component.columnHeadersLogic.rows = [{ id: '3' }, { id: '4' }];
      const spy = jest.spyOn(component.onRowOrderChange, 'emit');

      component.dropRow({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<{ id: string }[]>);

      expect(component.columnHeadersLogic.rows.length).toBe(2);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({
          previousIndex: 0,
          currentIndex: 1,
          updatedTableRows: component.columnHeadersLogic.rows,
        })
      );
    });
  });

  describe('onRowKeyUp', () => {
    it('should do nothing when Tab key is pressed', () => {
      component.onRowKeyUp({ key: 'Tab' } as KeyboardEvent, undefined);
      expect(component.columnHeadersLogic.rows.length).toBe(0);
    });

    it('should not affect row collection when Escape key is pressed', () => {
      const item1 = { id: '3' };
      const item2 = { id: '4' };
      component.columnHeadersLogic.rows = [item1, item2];
      component.onRowKeyUp(
        { key: KeyboardEventKey.Escape, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        item2
      );
      expect(component.columnHeadersLogic.rows.length).toBe(2);
      expect(component.columnHeadersLogic.rows[0]).toBe(item1);
      expect(component.columnHeadersLogic.rows[1]).toBe(item2);
    });
  });

  describe('onMoreMenu', () => {
    it('should emit onMoreMenuItem with Delete key and row when Delete menu item is clicked', () => {
      component.onMoreMenu('Undefined', undefined);

      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onMoreMenu(MoreKeys.Delete, undefined);
      expect(spy).toHaveBeenCalledWith({ row: undefined, menuItem: MoreKeys.Delete });
    });

    it('should emit onMoreMenuItem with Duplicate key and row when Duplicate menu item is clicked', () => {
      component.onMoreMenu('Undefined', undefined);
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onMoreMenu(MoreKeys.Duplicate, undefined);
      expect(spy).toHaveBeenCalledWith({ row: undefined, menuItem: MoreKeys.Duplicate });
    });
  });

  describe('getMoremenuVisible', () => {
    it('should return false when there are no menu items, regardless of getRowInfo being configured or not', () => {
      const item = { id: '' };

      component.moreMenuItems = [];

      expect(component.getMoremenuVisible(item)).toBeFalsy();

      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: false });
      expect(component.getMoremenuVisible(item)).toBeFalsy();

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: true, disableToggle: false, toggleIsOn: false });
      expect(component.getMoremenuVisible(item)).toBeFalsy();
    });

    it('should check rowinfo when there are menu items, and return true if getRowInfo is not configured', () => {
      const item = { id: '' };

      const deleteItem = new DropdownItem('delete');
      deleteItem.key = 'delete';
      component.moreMenuItems.push(deleteItem);

      expect(component.getMoremenuVisible(item)).toBeTruthy();
    });

    it('should check rowinfo when there are menu items, and return !hideToggle', () => {
      const item = { id: '' };

      const deleteItem = new DropdownItem('delete');
      deleteItem.key = 'delete';
      component.moreMenuItems.push(deleteItem);

      component.getRowInfo = new TableGetRowInfo();

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: false });
      expect(component.getMoremenuVisible(item)).toBeTruthy();

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: true, disableToggle: true, toggleIsOn: false });
      expect(component.getMoremenuVisible(item)).toBeFalsy();
    });
  });

  describe('getFieldValue', () => {
    it('should return field value from getRowInfo when getFieldValue is configured', () => {
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getFieldValue = () => true;
      expect(component.getFieldValue({}, '')).toBe(true);
    });

    it('should return field value from data object when getRowInfo is not configured', () => {
      const dataItem = { myField: 'hello' };
      expect(component.getFieldValue(dataItem, 'myField')).toBe('hello');
    });
  });

  describe('isIconColumn', () => {
    it('should return false when column has no displayAsIcon and is not toggle column', () => {
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      expect(component.isIconColumn(colData)).toBeFalsy();
    });

    it('should return true when column has displayAsIcon set to true', () => {
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      colData.displayAsIcon = true;
      expect(component.isIconColumn(colData)).toBeTruthy();
    });
  });

  describe('getIconColor', () => {
    it('should return empty string when getRowInfo is not configured', () => {
      expect(component.getIconColor({})).toBe('');
    });

    it('should return empty string when getIconInfo returns undefined', () => {
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getIconInfo = () => undefined;
      expect(component.getIconColor({})).toBe('');
    });

    it('should return iconColor when getIconInfo returns icon data with a color', () => {
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getIconInfo = () => ({ iconName: 'check', iconColor: 'error' });
      expect(component.getIconColor({})).toBe('error');
    });
  });

  describe('getFormattedFieldText', () => {
    it('should return empty string when getFieldValue is not configured and no valueToTextMap', () => {
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getFieldValue = undefined;
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      expect(component.getFormattedFieldText({}, colData)).toBe('');
    });

    it('should return empty string when valueToTextMap is present but value has no match', () => {
      component.getRowInfo = new TableGetRowInfo();
      component.getRowInfo.getFieldValue = undefined;
      const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      colData.valueToTextMap = [];
      expect(component.getFormattedFieldText({}, colData)).toBe('');
    });
  });

  describe('toggleClicked', () => {
    it('should emit TurnOff when toggle is on and not hidden or disabled, and TurnOn when toggle is off', () => {
      const item = {
        id: 'Dummy',
        totalsPageItem: { active: false },
      };
      component.columnHeadersLogic.rows = [item];
      component.getRowInfo = new TableGetRowInfo();
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: true, disableToggle: false, toggleIsOn: true });
      component.toggleClicked(item);
      expect(spy).not.toHaveBeenCalled();

      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: true });
      component.toggleClicked(item);
      expect(spy).toHaveBeenCalledWith({ row: item, menuItem: MoreKeys.TurnOff });

      spy.mockClear();
      component.getRowInfo.getToggleInfo = () => ({ hideToggle: false, disableToggle: false, toggleIsOn: false });
      component.toggleClicked(item);
      expect(spy).toHaveBeenCalledWith({ row: item, menuItem: MoreKeys.TurnOn });
    });
  });

  describe('isDraggable', () => {
    it('should return false when row index is out of bounds and true when row has drag info', () => {
      const rowData = { id: '1', data: 'abc' };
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
    it('should return move cursor when row is draggable and empty string when not draggable', () => {
      const rowData = { id: '1', data: 'abc' };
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
    it('should return background color from row display info when configured', () => {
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
    it('should return correct toggle state, disabled, and visibility when getRowInfo is configured', () => {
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
    it('should return positive column width and correct toggle column width based on row count', () => {
      expect(component.rowNumberColumnWidth).toBeGreaterThan(0);
      expect(parseInt(component.rowNumberColumnWidthPx)).toBeGreaterThan(0);
      expect(component.rowToggleColumnWidthPx).toEqual('13');
      expect(component.rowCollection).toEqual([]);
    });
  });

  describe('initializeSortHeader', () => {
    it('initializeSortHeader', () => {
      // COVERAGE_ONLY
      const rowData = { id: '1', data: 'abc' };
      component.setRowCollection = [];

      component.initializeSortHeader();
      expect(component.rowCollection.length).toBe(0);

      component.setRowCollection = [rowData];
      component.initializeSortHeader();
      expect(component.rowCollection.length).toBe(1);

      const colData: ColumnInfo = new ViewColumnInfo('data', 'A B C', DataType.String, 20);
      component.setColumnInfos = [];

      component.initializeSortHeader();
      expect(component.columnInfos.length).toBe(0);

      component.initializeSortHeader();
      component.setColumnInfos = [colData];
      expect(component.columnInfos.length).toBe(1);

      component.initializeSortHeader();
      expect(component.columnInfos.length).toBe(1);
    });

    it('initializeSortHeader (caller)', () => {
      // COVERAGE_ONLY
      component.columnInfos = [];
      component.initialSortFieldName = '1';
      component.initializeSortHeader();
      component.initializeSortHeader(true);
    });
  });

  describe('initializeTextInputRows', () => {
    it('should not throw when row collection or column infos are not set', () => {
      component.setRowCollection = [];
      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(0);
    });

    it('should initialize text input logic for each row when rows, columns, and field names are all set', () => {
      const rowData = { id: '1', data: 'abc' };
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ['data'];
      const colData: ColumnInfo = new ViewColumnInfo('data', 'A B C', DataType.String, 20);
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();
      expect(component.rowCollection.length).toBe(1);
      expect(component.columnInfos.length).toBe(1);
    });
  });

  describe('textColumnMaxLength', () => {
    it('should return undefined when column has no maxLengthOrValue set', () => {
      const rowData = { id: '1', data: 'abc' };
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ['data'];
      const colData: ColumnInfo = new ViewColumnInfo('data', 'A B C', DataType.String, 20);
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();
      expect(component.textColumnMaxLength(0)).toBe(undefined);
    });

    it('should return undefined when textInputFieldNames is not set', () => {
      component.initializeTextInputRows();
      expect(component.textColumnMaxLength(0)).toBe(undefined);
    });
  });

  describe('getTextInputId', () => {
    it('should return formatted text input id with row id and column index', () => {
      const rowData = { id: 'xyz', data: 'abc' };
      component.setRowCollection = [rowData];

      const id = component.getTextInputId(0, 1);
      expect(id).toBe('text-input-rowid-xyz-columnIndex-1');
    });
  });

  describe('textInputEditComplete', () => {
    it('textInputEditComplete', () => {
      // COVERAGE_ONLY
      const rowData = { id: 'xyz', data: 'abc', dataLogic: new TextInputLogic() };
      const colData: ColumnInfo = new ViewColumnInfo('data', 'Data', DataType.String, 20);
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ['data'];
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();

      component.textInputEditComplete(true, 0, 0);
      component.validateInputField = new TableValidateInputField();

      let error = { errorCode: '', errorArgs: {} };
      component.validateInputField.testChangedValue = (item: object, fieldName: string, newValue: 'def') => {
        return error;
      };

      component.textInputEditComplete(true, 0, 0);

      error = { errorCode: 'oops', errorArgs: {} };
      component.textInputEditComplete(true, 0, 0);
    });
  });

  describe('isDisabledRow', () => {
    it('should return false and emit isRowHasError false when no text input errors exist', () => {
      const spy = jest.spyOn(component.isRowHasError, 'emit');
      const rowData = { id: 'xyz', data: 'abc', dataLogic: new TextInputLogic() };
      const colData: ColumnInfo = new ViewColumnInfo('data', 'Data', DataType.String, 20);
      component.setRowCollection = [rowData];
      component.textInputFieldNames = ['data'];
      component.setColumnInfos = [colData];
      component.initializeTextInputRows();

      const result = component.isDisabledRow(0);
      expect(result).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should return true when component is disabled', () => {
      component.disabled = true;
      expect(component.isDisabledRow(0)).toBe(true);
    });
  });

  describe('textInputFocus', () => {
    it('should set focusOnTextInput to true when focused and false when focus is lost', () => {
      component.focusOnTextInput = false;
      component.textInputFocus(0, 0);
      expect(component.focusOnTextInput).toBeTruthy();
      component.textInputFocusOut(0, 0);
      expect(component.focusOnTextInput).toBeFalsy();
    });

    it('should emit rowClick with row and fieldName when textInputFocus is called with rows and columns set', () => {
      const rowData = { id: 'xyz', data: 'abc' };
      const colData: ColumnInfo = new ViewColumnInfo('data', 'Data', DataType.String, 20);
      component.setRowCollection = [rowData];
      component.setColumnInfos = [colData];
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.textInputFocus(0, 0);
      expect(spy).toHaveBeenCalledWith({ row: rowData, textInputFieldName: 'data' });
    });
  });

  describe('textColumnPlaceholder', () => {
    it('should return empty string when columnInfos is not set', () => {
      const result = component.textColumnPlaceholder(0);
      expect(result).toBe('');
    });

    it('should return column placeholder when it is explicitly set on the column info', () => {
      const colData: ColumnInfo = new ViewColumnInfo('data', 'Data', DataType.String, 20);
      (colData as any).placeholder = 'Enter data...';
      component.setColumnInfos = [colData];
      const result = component.textColumnPlaceholder(0);
      expect(result).toBe('Enter data...');
    });
  });

  describe('isTextColumn', () => {
    it('should return true when column is not a text input column and false when it is', () => {
      const colData: ColumnInfo = new ViewColumnInfo('data', 'A B C', DataType.String, 20);

      component.setColumnInfos = [colData];
      let result = component.isTextColumn(colData);
      expect(result).toBeTruthy();

      component.setTextInputFieldNames = ['data'];
      result = component.isTextColumn(colData);
      expect(result).toBeFalsy();
    });
  });

  describe('onRowClick', () => {
    it('should emit rowClick with row when row is not disabled and not emit when row is disabled', () => {
      const row = { id: '1' };
      const event: Event = new MouseEvent('click');
      const spy = jest.spyOn(component.rowClick, 'emit');
      const index = 1;
      component.onRowClick(event, row, index, 0);
      expect(spy).toHaveBeenCalledWith({ row });
      expect(component.isDisabledRow(index)).toBe(false);

      spy.mockClear();
      component.notDraggable = true;
      component.disabled = true;
      component.onRowClick(event, row, index, 0);
      expect(spy).not.toHaveBeenCalled();
      expect(component.isDisabledRow(index)).toBe(true);
    });
  });

  describe('onDoubleClick', () => {
    it('should emit rowDoubleClick with row when not disabled and not emit when disabled', () => {
      const row = { id: '1' };
      const event: Event = new MouseEvent('click');
      const spy = jest.spyOn(component.rowDoubleClick, 'emit');
      const index = 1;
      component.onDoubleClick(event, row, index, 0);
      expect(spy).toHaveBeenCalledWith({ row });
      expect(component.isDisabledRow(index)).toBe(false);

      spy.mockClear();
      component.notDraggable = true;
      component.disabled = true;
      component.onDoubleClick(event, row, index, 0);
      expect(spy).not.toHaveBeenCalled();
      expect(component.isDisabledRow(index)).toBe(true);
    });
  });

  describe('onClickTableDiv', () => {
    it('should emit nonRowClick when table div is clicked', () => {
      const event: Event = new MouseEvent('click');
      const spy = jest.spyOn(component.nonRowClick, 'emit');
      component.onClickTableDiv(event);
      expect(spy).toHaveBeenCalled();
      component.nonRowClick = undefined;
      component.onClickTableDiv(event);
    });
  });

  describe('onRowKeyDown', () => {
    it('should focus find input when Ctrl+F is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true });
      component.findState = new FindState(undefined);
      const spy = jest.spyOn(component.findState, 'setFocusToTextInput');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('should not emit rowClick when focus is on text input and Enter is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Enter });
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.focusOnTextInput = true;
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should emit rowClick when Space key is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Space });
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('should emit rowClick when Enter key is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Enter });
      const spy = jest.spyOn(component.rowClick, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalled();
    });

    it('should emit Delete menu item when Delete key is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Delete });
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalledWith({ row: undefined, menuItem: MoreKeys.Delete });
    });

    it('should emit Up menu item when ArrowUp key is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.ArrowUp });
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalledWith({ row: undefined, menuItem: MoreKeys.Up });
    });

    it('should emit Down menu item when ArrowDown key is pressed', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.ArrowDown });
      const spy = jest.spyOn(component.onMoreMenuItem, 'emit');
      component.onRowKeyDown(event);
      expect(spy).toHaveBeenCalledWith({ row: undefined, menuItem: MoreKeys.Down });
    });
  });

  describe('onKeyPress', () => {
    it('should prevent default when Space is pressed and focus is not on text input', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Space });
      const spy = jest.spyOn(event, 'preventDefault');
      component.focusOnTextInput = false;
      component.onKeyPress(event);
      expect(spy).toHaveBeenCalled();
    });

    it('should do nothing when Space is pressed and focus is on text input', () => {
      let event: KeyboardEvent;
      event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Space });
      const spy = jest.spyOn(event, 'preventDefault');
      component.focusOnTextInput = true;
      component.onKeyPress(event);
      expect(spy).toHaveBeenCalledTimes(0);
    });
  });

  describe('setInitialSortFieldName', () => {
    it('setInitialSortFieldName', () => {
      // COVERAGE_ONLY
      component.setInitialSortFieldName = 'test';
      component.setInitialSortFieldName = undefined;
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
