import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { TableComponent, ButtonTypes, TableGetRowInfo } from './table.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SectionHeaderComponent } from '../section-header/section-header.component';
import { AssemblyMember } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { TotalsPageEditItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { RouterTestingModule } from '@angular/router/testing';
import { MoreKeys } from '../more-menu/more-menu.component';
import { KeyboardEventKey } from '../common/keyboard';
import { ColumnInfo, DataType, ValueToText } from '@hcworkspace/ecui/utils-common';
import { FindState, TableValidateInputField, TextInputLogic, ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { PrimaryButtonComponent } from '../buttons/primary-button/primary-button.component';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  const eventStub = <any>{
    stopPropagation: () => {},
    stopImmediatePropagation: () => {},
    preventDefault: () => {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() { return ""},
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), RouterTestingModule],
      declarations: [TableComponent, SectionHeaderComponent, PrimaryButtonComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: Event, useFactory: () => eventStub }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;
    component.menuItems = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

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

  it('should emit new entry row type', () => {
    const spy = spyOn(component.newEntryEvent, 'emit');
    component.newEntry('row type');
    expect(spy).toHaveBeenCalled();
  });

  // it('should add row into the row collection', () => {
  //   const rowData = { data: 'abc' };
  //   component.addRow([rowData]);
  //   expect(component.rowCollection).toEqual([[rowData]]);
  // });

  it('on dropping Row', () => {
    let item = new AssemblyMember();
    item.id = '3';

    component.columnHeadersLogic.rows = [];
    component.columnHeadersLogic.rows.push(item);

    item = new AssemblyMember();
    item.id = '4';
    component.columnHeadersLogic.rows.push(item);
    const spy = spyOn(component.onRowOrderChange, 'emit');

    component.dropRow({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<AssemblyMember[]>);
    expect(component.columnHeadersLogic.rows.length).toBe(2);
    expect(spy).toHaveBeenCalled();
  });

  it('on Row Click', () => {
    component.onRowKeyUp({ key: 'Tab' } as KeyboardEvent, undefined);
    expect(component.columnHeadersLogic.rows.length).toBe(0);

    let item = new AssemblyMember();
    item.id = '3';

    component.columnHeadersLogic.rows = [];
    component.columnHeadersLogic.rows.push(item);

    item = new AssemblyMember();
    item.id = '4';
    component.columnHeadersLogic.rows.push(item);
    component.onRowKeyUp({ key: KeyboardEventKey.Escape, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent, item);
    expect(component.columnHeadersLogic.rows.length).toBe(2);
    
    // component.notDraggable = true;
    // const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {}  };
    // const eventSpy = spyOn(event, 'stopPropagation');
    // component.onRowKeyUp( event as KeyboardEvent, item);
    // expect(component.columnHeadersLogic.rows.length).toBe(2);
    // expect(eventSpy).toHaveBeenCalled();

    // const spy = spyOn(component.onMoreMenuItem, 'emit');
    // component.onRowKeyUp({ key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {}  } as KeyboardEvent, item);
    // expect(spy).toHaveBeenCalled();
  });

  it('click delete more menu item', () => {
    component.onMoreMenu('Undefined', undefined);

    const spy = spyOn(component.onMoreMenuItem, 'emit').and.callThrough();
    component.onMoreMenu(MoreKeys.Delete, undefined);
    expect(spy).toHaveBeenCalled();
  });

  //TODO: commented below test to prevent randon failing
  it('click duplicate more menu item', () => {
    component.onMoreMenu('Undefined', undefined);
    const spy = spyOn(component.onMoreMenuItem, 'emit');
    component.onMoreMenu(MoreKeys.Duplicate, undefined);
    expect(spy).toHaveBeenCalled();
  });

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

  // it('should onKeyPressRow', () => {
  //   const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
  //   spyOn(event, 'preventDefault');
  //   spyOn(event, 'stopPropagation');
  //   component.onKeyPressRow(event);
  //   expect(event.preventDefault).toHaveBeenCalled();
  //   expect(event.stopPropagation).toHaveBeenCalled();

  //   const event1 = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
  //   spyOn(event1, 'preventDefault');
  //   component.onKeyPressRow(event1);
  //   expect(event1.preventDefault).not.toHaveBeenCalled();
  // });

  // need to rework this one
  it('Toggle Switch', () => {
    const item = new TotalsPageEditItem();
    component.columnHeadersLogic.rows = [];
    component.columnHeadersLogic.rows.push(item);
    component.toggleClicked(item);

    component.getRowInfo = new TableGetRowInfo();
    component.getRowInfo.getToggleInfo = () => {
      return { hideToggle: true, disableToggle: false, toggleIsOn: true };
    };
    component.toggleClicked(item);

    component.getRowInfo.getToggleInfo = () => {
      return { hideToggle: false, disableToggle: false, toggleIsOn: true };
    };
    component.columnHeadersLogic.rows[0].totalsPageItem.active = true;
    component.toggleClicked(item);
    expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();

    component.getRowInfo.getToggleInfo = () => {
      return { hideToggle: false, disableToggle: false, toggleIsOn: false };
    };
    component.toggleClicked(item);
    expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();
  });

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

  it('get Toggle State, Toggle Disabled and Toggle Visible', () => {
    expect(component.getToggleState(new TotalsPageEditItem())).toBeFalsy();
    expect(component.getToggleVisible(new TotalsPageEditItem())).toBeFalsy();
    expect(component.getToggleDisabled(new TotalsPageEditItem())).toBeFalsy();

    component.getRowInfo = new TableGetRowInfo();
    component.getRowInfo.getToggleInfo = () => {
      return { hideToggle: false, disableToggle: true, toggleIsOn: true };
    };
    expect(component.getToggleState(new TotalsPageEditItem())).toBeTruthy();
    expect(component.getToggleVisible(new TotalsPageEditItem())).toBeTruthy();
    expect(component.getToggleDisabled(new TotalsPageEditItem())).toBeTruthy();
  });

  it('To cover get functions', () => {
    expect(component.rowNumberColumnWidth).toBeGreaterThan(0);
    expect(component.rowNumberColumnWidthPx).toBeGreaterThan(0);
    expect(component.rowToggleColumnWidthPx).toEqual('13');
    expect(component.rowCollection).toEqual([]);
  });

  it('initializeSortHeader', () => {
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

  it('getTextInputId', () => {
    const rowData = { id: "xyz", data: 'abc' };
    component.setRowCollection = [rowData];

    let id = component.getTextInputId(0, 1);
    expect(id).toBe("text-input-rowid-xyz-columnIndex-1");    

  });

  it('textInputEditComplete', () => {
    const rowData = { id: "xyz", data: 'abc', dataLogic: new TextInputLogic() };
    const colData: ColumnInfo = new ViewColumnInfo("data", 'Data', DataType.String, 20);
    component.setRowCollection = [rowData];
    component.textInputFieldNames = ["data"];     
    component.setColumnInfos = [colData];
    component.initializeTextInputRows();

    component.textInputEditComplete({} as Event, 0, 0);
    component.validateInputField = new TableValidateInputField();

    let error = { errorCode: "", errorArgs: {}};
    component.validateInputField.testChangedValue = (item: object, fieldName: string, newValue: "def") => { return error;};

    component.textInputEditComplete({} as Event, 0, 0);

    error = { errorCode: "oops", errorArgs: {}};
    component.textInputEditComplete({} as Event, 0, 0);

  });

  it('isDisabledRow', () => {
    const spy = spyOn(component.isRowHasError, 'emit');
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

  it('isDisabledRow should emit isRowHasError', () => {
    const spy = spyOn(component.isRowHasError, 'emit');
    let dataLogic= new TextInputLogic();
    dataLogic.errorCode = 'required';
    const rowData = { id: "xyz", data: 'abc', dataLogic };
    const colData: ColumnInfo = new ViewColumnInfo("data", 'Data', DataType.String, 20);
    component.setRowCollection = [rowData];
    component.textInputFieldNames = ["data"];   
    component.setColumnInfos = [colData];
    component.initializeTextInputRows();

    let result = component.isDisabledRow(0);
    expect(result).toBe(false);  
    expect(spy).toHaveBeenCalledWith(true);  
  });

  it('focusOnTextInput', () => {
    component.focusOnTextInput = false;
    component.textInputFocus(0, 0);
    expect(component.focusOnTextInput).toBeTruthy();    
    component.textInputFocusOut(0, 0);
    expect(component.focusOnTextInput).toBeFalsy();    
  });

  

  it('textColumnPlaceholder', () => {
    let result = component.textColumnPlaceholder(0);
    if (component.translation  && component.columnInfos)
    expect(result).toBeTruthy();    
    else
      expect(result).toBeFalsy();
  });

  it('isTextColumn', () => {
    const colData: ColumnInfo = new ViewColumnInfo("data", 'A B C', DataType.String, 20);

    component.setColumnInfos = [colData];    
    let result = component.isTextColumn(colData);
    expect(result).toBeTruthy();    

    component.setTextInputFieldNames = ["data"];    
    result = component.isTextColumn(colData);
    expect(result).toBeFalsy();    
  });

  it('onRowClick', () => {
    const row = { id: "1"};
    const event: Event = new MouseEvent("click");
    const spy = spyOn(component.rowClick, 'emit');
    const index = 1;
    component.onRowClick(event, row, index);
    expect(component.isDisabledRow(index)).toBe(false);
    component.notDraggable  = true;
    component.disabled = true;
    component.onRowClick(event, row, index);
    expect(spy).toHaveBeenCalled();
    expect(component.isDisabledRow(index)).toBe(true);
  });
  
  it('onDoubleClick', () => {
    const row = { id: "1"};
    const event: Event = new MouseEvent("click");
    const spy = spyOn(component.rowDoubleClick, 'emit');
    const index = 1;
    component.onDoubleClick(event, row, index);
    expect(component.isDisabledRow(index)).toBe(false);
    component.notDraggable  = true;
    component.disabled = true;
    component.onDoubleClick(event, row, index);
    expect(spy).toHaveBeenCalled();
    expect(component.isDisabledRow(index)).toBe(true);
  });

  it('onClickTableDiv', () => {
    const event: Event = new MouseEvent("click");
    const spy = spyOn(component.nonRowClick, 'emit');
    component.onClickTableDiv(event);
    expect(spy).toHaveBeenCalled();
    component.nonRowClick = undefined;
    component.onClickTableDiv(event);
  });

  it('onRowKeyDown1', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: "f", ctrlKey: true});
    component.findState = new FindState(undefined);
    const spy = spyOn(component.findState, 'setFocusToTextInput');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  });

  it('onRowKeyDown2', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Enter});
    const spy = spyOn(component.rowClick, 'emit');
    component.focusOnTextInput = true;
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalledTimes(0);
  });

  it('onRowKeyDown3', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
    const spy = spyOn(component.rowClick, 'emit');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onRowKeyDown4', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Enter});
    const spy = spyOn(component.rowClick, 'emit');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onRowKeyDown5', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Delete});
    const spy = spyOn(component.onMoreMenuItem, 'emit');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onRowKeyDown6', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.ArrowUp});
    const spy = spyOn(component.onMoreMenuItem, 'emit');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onRowKeyDown6', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.ArrowDown});
    const spy = spyOn(component.onMoreMenuItem, 'emit');
    component.onRowKeyDown(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onKeyPress1', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
    const spy = spyOn(event, 'preventDefault');
    component.focusOnTextInput = false;
    component.onKeyPress(event);
    expect(spy).toHaveBeenCalled();
  }); 

  it('onKeyPress2', () => {
    let event: KeyboardEvent;
    event = new KeyboardEvent("keydown", {key: KeyboardEventKey.Space});
    const spy = spyOn(event, 'preventDefault');
    component.focusOnTextInput = true;
    component.onKeyPress(event);
    expect(spy).toHaveBeenCalledTimes(0);
  }); 

  it('setInitialSortFieldName', () => {
    component.setInitialSortFieldName = "test";
    component.setInitialSortFieldName = undefined;
  }); 

  it('initializeSortHeader', () => {
    component.columnInfos  = [];
    component.initialSortFieldName  = "1";
    component.initializeSortHeader();
    component.initializeSortHeader(true);
  }); 

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});