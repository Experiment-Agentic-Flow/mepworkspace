import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { TableComponent, ButtonTypes } from './table.component';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SectionHeaderComponent } from '../section-header/section-header.component';
import { AssemblyMember } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { TotalsPageEditItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { MoreKeys } from '../more-menu/more-menu.component';
import { KeyboardEventKey } from '../common/keyboard';
import { ColumnInfo, DataType, ValueToText } from '@hcworkspace/ecui/utils-common';
import { ViewColumnInfo } from '@hcworkspace/ecui/ui-common';
import { PrimaryButtonComponent } from '../buttons/primary-button/primary-button.component';
import { Component, Input } from '@angular/core';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  const eventStub = <any>{
    stopPropagation: () => {},
    stopImmediatePropagation: () => {},
    preventDefault: () => {}
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), MatIconModule, RouterTestingModule],
      declarations: [TableComponent, SectionHeaderComponent, PrimaryButtonComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Event, useFactory: () => eventStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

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

    component.buttonType = ButtonTypes.BsDropdown;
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
    const rowData = { data: 'abc' };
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
    component.onRowKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent, item);
    expect(component.columnHeadersLogic.rows.length).toBe(2);

    component.onRowKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent, item);
    expect(component.columnHeadersLogic.rows.length).toBe(2);

    const spy = spyOn(component.onMoreMenuItem, 'emit');
    component.onRowKeyUp({ key: KeyboardEventKey.Delete } as KeyboardEvent, item);
    expect(spy).toHaveBeenCalled();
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
    const item = {};
    expect(component.getMoremenuVisible(item)).toBeTruthy();

    const data: { hideToggle: boolean; disableToggle: boolean; state: boolean } = {
      hideToggle: false,
      disableToggle: false,
      state: false
    };
    component.getRowToggleInfo = () => data;
    expect(component.getRowToggleInfo(item).disableToggle).toBeFalsy();
    expect(component.getRowToggleInfo(item).hideToggle).toBeFalsy();
    expect(component.getRowToggleInfo(item).state).toBeFalsy();
    expect(component.getMoremenuVisible(item)).toBeTruthy();
  });

  it('should get field value', () => {
    const colData: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
    expect(component.isIconColumn(colData)).toBeFalsy();
    expect(component.getIconColor({})).toEqual('');
    component.getColumnIconName({}, colData);

    colData.displayAsIcon = true;

    component.getIconInfo = () => undefined;
    component.getColumnIconName({}, colData);
    expect(component.getIconColor({})).toEqual('');

    const data: { iconName: string; iconColor: string } = { iconName: 'check', iconColor: 'error' };
    component.getColumnIconName({}, colData);
    expect(component.getIconColor({})).toEqual('');

    component.getIconInfo = () => data;
    expect(component.getIconColor({})).toEqual('error');

    component.customGetFieldValue = ({}, fieldName: 'feildName') => {};
    component.getColumnIconName({}, colData);
    expect(component.isIconColumn(colData)).toBeTruthy();
    component.customGetFieldValue = undefined;
    expect(component.getFormattedFieldText({}, colData)).toBe('');

    colData.valueToTextMap = [];
    expect(component.getFormattedFieldText({}, colData)).toBe('');

    component.customGetFieldValue = () => {
      return true;
    };
    expect(component.getFieldValue({}, '')).toBeTruthy();
  });

  it('should onKeyPressRow', () => {
    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressRow(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    const event1 = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event1, 'preventDefault');
    component.onKeyPressRow(event1);
    expect(event1.preventDefault).not.toHaveBeenCalled();
  });

  // need to rework this one
  it('Toggle Switch', () => {
    const item = new TotalsPageEditItem();
    component.columnHeadersLogic.rows = [];
    component.columnHeadersLogic.rows.push(item);
    component.toggleClicked(item);

    component.getRowToggleInfo = () => {
      return { hideToggle: true, disableToggle: false, state: true };
    };
    component.toggleClicked(item);

    component.getRowToggleInfo = () => {
      return { hideToggle: false, disableToggle: false, state: true };
    };
    component.columnHeadersLogic.rows[0].totalsPageItem.active = true;
    component.toggleClicked(item);
    expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();

    component.getRowToggleInfo = () => {
      return { hideToggle: false, disableToggle: false, state: false };
    };
    component.toggleClicked(item);
    expect(component.columnHeadersLogic.rows[0].totalsPageItem.active).toBeTruthy();
  });

  it('is row Dragable', () => {
    expect(component.isDragable(1)).toBeFalsy();

    const data: { isRowToDrag: boolean } = { isRowToDrag: false };
    component.getRowDragDropInfo = () => data;
    expect(component.isDragable(1)).toBeTruthy();
  });

  it('get Cursor position to show grab icon', () => {
    expect(component.getCursor(1)).toBe('');

    const data: { isRowToDrag: boolean } = { isRowToDrag: true };
    component.getRowDragDropInfo = () => data;
    expect(component.getCursor(1)).toBe('grab');

    const info: { isRowToDrag: boolean } = { isRowToDrag: false };
    component.getRowDragDropInfo = () => info;
    expect(component.getCursor(1)).toBeFalsy();
  });

  it('get row display info', () => {
    expect(component.bkgdColor(1)).toBe('');

    const data: { bkgdColor: string } = { bkgdColor: '#000000' };
    component.getRowDisplayInfo = () => data;
    expect(component.bkgdColor(1)).toBe('#000000');

    const info: { bkgdColor: string } = undefined;
    component.getRowDisplayInfo = () => info;
    expect(component.bkgdColor(1)).toBe('');
  });

  it('get Toggle State, Toggle Disabled and Toggle Visible', () => {
    expect(component.getToggleState(new TotalsPageEditItem())).toBeFalsy();
    expect(component.getToggleVisible(new TotalsPageEditItem())).toBeFalsy();
    expect(component.getToggleDisabled(new TotalsPageEditItem())).toBeFalsy();

    component.getRowToggleInfo = () => {
      return { hideToggle: false, disableToggle: true, state: true };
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

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
