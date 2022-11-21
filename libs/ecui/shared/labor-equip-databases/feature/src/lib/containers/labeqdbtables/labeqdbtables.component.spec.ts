import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqDbTablesComponent, TableDefinition, TableId } from './labeqdbtables.component';
import { LabEqDbRowComponent } from '../../components/labeqdbrow/labeqdb-row.component';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqTradeDto, LabEqTradesFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ChangeDetectorRef } from '@angular/core';
import { LaborEquipTradesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import {
  SnackbarService,
  TextInputComponent,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  SnackbarEntry,
  PrimaryButtonComponent,
  BreadcrumbComponent,
  ComboTitleComponent,
  SpinnerComponent,
  BsSimpleModalComponent,
  TextInputErrorComponent,
  MoreMenuComponent,
  BsComponentModalComponent,
  IconButtonComponent,
} from '@hcworkspace/ecui/ui-common';
import { nameof, TrackableChangeUpdate, UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MockComponent } from 'ng-mocks';
import { NavigationFacade } from '@hcworkspace/shared/application/shell/data-access';
import { MockMatIconComponent } from '../../components/labeqdbrow/labeqdb-row.component.spec';
import { TypeId } from '@hcworkspace/ecui/shared/estimates/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LabEqTableRowComponent } from '../../components/labeqtable-row/labeqtable-row.component';
import { LabEqRateTableComponent } from '../labeqratetable/labeqratetable.component';

describe('LabEqDbTablesComponent', () => {
  let component: LabEqDbTablesComponent;
  let fixture: ComponentFixture<LabEqDbTablesComponent>;

  beforeEach(waitForAsync(() => {
    const LabEqTradesFacadeStub = <any>{
      get allLabEqDbs$() {
        return of([]);
      },
      get loaded$() {
        return of(true);
      },
      get restoredLabEqDb$() {
        return of(undefined);
      },
      get deletedLabEqDb$() {
        return of(undefined);
      },
      get duplicatedLabEqDbId$() {
        return of(undefined);
      },
      get updateError$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getCreated$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      get getDuplicatedLabEqDb$() {
        return of(undefined);
      },
      get restoredLabEqDbId$() {
        return of(undefined);
      },
      updateLabEqDb: () => {},
      loadAllLabEqDbs: () => {},
      clearDeletedLabEqDb: () => {},
      clearRestoredLabEqDb: () => {},
      clearLabEqDb: () => {},
      deleteLabEqDb: () => {},
      duplicateLabEqDb: () => {},
      restoreLabEqDb: () => {},
      clearDuplicatedLabEqDb: () => {},
      clearCreatedLabEqDb: () => {},
    };

    const snackBarServiceStub = <any>{
      show() {},
      clearEntry() {},
    };

    const navigationFacadeStub = {
      get isSidebarExpanded$() {
        return of(true);
      },
    };

    const licenseFacadeStub = {
      get featureFlagData$() {
        return of({ Twine_LaborRate: true });
      },
      get flagsLoaded$() {
        return of(true);
      },
    };

    TestBed.configureTestingModule({
      declarations: [
        LabEqDbTablesComponent,
        LabEqTableRowComponent,
        TextInputComponent,
        IconButtonComponent,
        SpinnerComponent,
        PrimaryButtonComponent,
        BsComponentModalComponent,
      ],
      imports: [
        UtilsCommonModule,
        RouterTestingModule.withRoutes([{ path: 'labor/ratetable/1', component: LabEqRateTableComponent }]),
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({}),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: LabEqTradesFacade, useFactory: () => LabEqTradesFacadeStub },
        { provide: LaborEquipTradesConfig, useValue: { laborEquipTradesURI: 'http://localhost:49792/labeqtrades' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
      ],
    })
      .overrideModule(MatIconModule, {
        remove: {
          declarations: [MatIcon],
          exports: [MatIcon],
        },
        add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent],
        },
      })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqDbTablesComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const tables = component.tables;

    // tslint:disable: no-bitwise
    let trade = new LabEqTradeDto();
    trade.id = '1';
    trade.code = 'test';
    trade.name = 'Tester';
    tables[0].items.push(trade);

    trade = new LabEqTradeDto();
    trade.id = '2';
    trade.code = 'prog';
    trade.name = 'Programmer';
    tables[0].items.push(trade);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should onSelectRow', () => {
    component.onSelectRow(TableId.trades, '1');
    expect(component.tables[0].selectedId).toBe('1');
  });

  it('should createOrEditRecord trades', () => {
    component.tableIdForCreateOrEditDialog = TableId.trades;

    expect(component.tables[0].items.length).toBe(2);

    let error = component.createOrEditRecord(TableId.trades, '', '', true);
    expect(error).toBeFalsy();
    error = component.createOrEditRecord(TableId.trades, '', '', false);
    expect(error).toBeTruthy();

    error = component.createOrEditRecord(TableId.trades, 'carp', 'Carpenter');
    expect(component.tables[0].items.length).toBe(3);
    expect(error).toBeFalsy();

    //duplicate should be error
    error = component.createOrEditRecord(TableId.trades, 'carp', 'Carpenter');
    expect(component.tables[0].items.length).toBe(3);
    expect(error).toBeTruthy();

    //update
    component.dialogMode = 'edit';
    component.tables[0].selectedId = '1';
    error = component.createOrEditRecord(TableId.trades, 'carp', 'Carpenter'); //dupe of second record
    expect(error).toBeTruthy();
    expect(component.tables[0].items.length).toBe(3);
    expect(component.tables[0].items[0]['code']).toBe('test');
    expect(component.tables[0].items[0]['name']).toBe('Tester');

    error = component.createOrEditRecord(TableId.trades, 'carp2', 'Carpenter'); //unique code
    expect(error).toBeFalsy();
    expect(component.tables[0].items.length).toBe(3);
    expect(component.tables[0].items[0]['code']).toBe('carp2');
    expect(component.tables[0].items[0]['name']).toBe('Carpenter');

    error = component.createOrEditRecord(
      TableId.trades,
      '12345678901234567890123456789012345678901234567890',
      '123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890'
    ); //exceed maxLengths
    expect(error).toBeTruthy();
    expect(component.tables[0].items.length).toBe(3);
  });

  it('should createOrEditRecord crews', () => {
    component.tableIdForCreateOrEditDialog = TableId.crews;

    expect(component.tables[2].items.length).toBe(0);

    let error = component.createOrEditRecord(TableId.crews, '', '', true);
    expect(error).toBeFalsy();
    error = component.createOrEditRecord(TableId.crews, '', '', false);
    expect(error).toBeTruthy();

    error = component.createOrEditRecord(TableId.crews, 'carp', 'Carpentry');
    expect(component.tables[2].items.length).toBe(1);
    expect(error).toBeFalsy();

    error = component.createOrEditRecord(TableId.crews, 'labor', 'Labor');
    expect(component.tables[2].items.length).toBe(2);
    expect(error).toBeFalsy();

    //duplicate should be error
    error = component.createOrEditRecord(TableId.crews, 'carp', 'Anything');
    expect(component.tables[2].items.length).toBe(2);
    expect(error).toBeTruthy();

    //update
    component.dialogMode = 'edit';
    component.tables[2].selectedId = component.tables[2].items[1]['id']; // select labor crew
    error = component.createOrEditRecord(TableId.crews, 'carp', 'Whatever'); //dupe of existing code
    expect(error).toBeTruthy();
    expect(component.tables[2].items.length).toBe(2);

    error = component.createOrEditRecord(TableId.crews, 'carp2', 'Carpenter'); //unique code
    expect(error).toBeFalsy();
    expect(component.tables[2].items.length).toBe(2);
    expect(component.tables[2].items[1]['code']).toBe('carp2');
    expect(component.tables[2].items[1]['name']).toBe('Carpenter');

    error = component.createOrEditRecord(
      TableId.crews,
      '12345678901234567890123456789012345678901234567890',
      '123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890'
    ); //exceed maxLengths
    expect(error).toBeTruthy();
    expect(component.tables[0].items.length).toBe(2);
  });

  it('should createOrEditRecord ratetables', () => {
    component.tableIdForCreateOrEditDialog = TableId.ratetables;

    expect(component.tables[1].items.length).toBe(0);

    let error = component.createOrEditRecord(TableId.ratetables, '', '', true);
    expect(error).toBeFalsy();
    error = component.createOrEditRecord(TableId.ratetables, '', '', false);
    expect(error).toBeTruthy();

    error = component.createOrEditRecord(TableId.ratetables, '', '2022 RS Means Standard Labor Rates');
    expect(component.tables[1].items.length).toBe(1);
    expect(error).toBeFalsy();

    error = component.createOrEditRecord(TableId.ratetables, '', '2022 RS Means Standard Labor Rates with O&P');
    expect(component.tables[1].items.length).toBe(2);
    expect(error).toBeFalsy();

    //duplicate should be error
    error = component.createOrEditRecord(TableId.ratetables, '', '2022 RS Means Standard Labor Rates');
    expect(component.tables[1].items.length).toBe(2);
    expect(error).toBeTruthy();

    //update
    component.dialogMode = 'edit';
    component.tables[1].selectedId = component.tables[1].items[1]['id']; // select O&P rate table
    error = component.createOrEditRecord(TableId.ratetables, '', '2022 RS Means Standard Labor Rates'); //dupe of existing name
    expect(error).toBeTruthy();
    expect(component.tables[1].items.length).toBe(2);
    expect(component.tables[1].items[1]['name']).toBe('2022 RS Means Standard Labor Rates with O&P'); //so didn't change

    error = component.createOrEditRecord(TableId.ratetables, '', '2022 RS Means Standard Labor Rates - In House'); //unique
    expect(error).toBeFalsy();
    expect(component.tables[1].items.length).toBe(2);
    expect(component.tables[1].items[1]['name']).toBe('2022 RS Means Standard Labor Rates - In House');

    error = component.createOrEditRecord(
      TableId.ratetables,
      '',
      '123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890'
    ); //exceed maxLengths
    expect(error).toBeTruthy();
    expect(component.tables[0].items.length).toBe(2);
  });

  it('should createOrEditRecord blends', () => {
    component.tableIdForCreateOrEditDialog = TableId.blends;

    expect(component.tables[3].items.length).toBe(0);

    let error = component.createOrEditRecord(TableId.blends, '', '', true);
    expect(error).toBeFalsy();
    error = component.createOrEditRecord(TableId.blends, '', '', false);
    expect(error).toBeTruthy();

    error = component.createOrEditRecord(TableId.blends, '', '10 Hours');
    expect(component.tables[3].items.length).toBe(1);
    expect(error).toBeFalsy();

    error = component.createOrEditRecord(TableId.blends, '', 'Holiday');
    expect(component.tables[3].items.length).toBe(2);
    expect(error).toBeFalsy();

    //duplicate should be error
    error = component.createOrEditRecord(TableId.blends, '', '10 Hours');
    expect(component.tables[3].items.length).toBe(2);
    expect(error).toBeTruthy();

    //update
    component.dialogMode = 'edit';
    component.tables[3].selectedId = component.tables[3].items[1]['id']; // select Holiday
    error = component.createOrEditRecord(TableId.blends, '', '10 Hours'); //dupe of existing name
    expect(error).toBeTruthy();
    expect(component.tables[3].items.length).toBe(2);
    expect(component.tables[3].items[1]['name']).toBe('Holiday');

    error = component.createOrEditRecord(TableId.blends, '', 'Holiday Pay'); //unique
    expect(error).toBeFalsy();
    expect(component.tables[3].items.length).toBe(2);
    expect(component.tables[3].items[1]['name']).toBe('Holiday Pay');

    error = component.createOrEditRecord(
      TableId.blends,
      '',
      '123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890'
    ); //exceed maxLengths
    expect(error).toBeTruthy();
    expect(component.tables[0].items.length).toBe(2);
  });

  it('should editSelectedRecord', () => {
    component.tables[0].selectedId = '1';
    component.editSelectedRecord(TableId.trades);
  });

  it('should deleteSelectedRecord from the top', () => {
    component.tables[0].selectedId = '1';
    component.deleteSelectedRecord(TableId.trades);
    expect(component.tables[0].items.length).toBe(1);
    component.deleteSelectedRecord(TableId.trades);
    expect(component.tables[0].items.length).toBe(0);
  });

  it('should deleteSelectedRecord from the bottom', () => {
    component.tables[0].selectedId = '2';
    component.deleteSelectedRecord(TableId.trades);
    expect(component.tables[0].items.length).toBe(1);
    component.deleteSelectedRecord(TableId.trades);
    expect(component.tables[0].items.length).toBe(0);
  });

  it('should onNewRecordOK', () => {
    component.tableIdForCreateOrEditDialog = TableId.trades;
    component.onNewRecordOK();
    expect(component.tables[0].items.length).toBe(2);
    const input = document.getElementById('new-record-code-input') as HTMLInputElement;
    input.value = 'carp';
    component.onNewRecordOK();
    expect(component.tables[0].items.length).toBe(3);
  });

  it('should onNewRecordCancel', () => {
    component.onNewRecordCancel();
  });

  it('should showFind', () => {
    component.toggleFind(TableId.trades);
    fixture.detectChanges();
    component.ngOnInit();
    expect(component.tables[0].showFind).toBeTruthy();
  });

  it('should onNewRecordCancel', () => {
    const onNewRecordCancel = spyOn(component, 'onNewRecordCancel');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onNewRecordCloseKeyDown(event);
    expect(onNewRecordCancel).toHaveBeenCalled();
  });

  it('should onNewRecordCodeKeyDown Enter', () => {
    const onNewRecordOK = spyOn(component, 'onNewRecordOK');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onNewRecordCodeKeyDown(event);
    expect(onNewRecordOK).toHaveBeenCalled();
  });

  it('should onNewLabEqCodeKeyDown Escape', () => {
    const onNewLabEqDbCancel = spyOn(component, 'onNewRecordCancel');
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onNewRecordCodeKeyDown(event);
    expect(onNewLabEqDbCancel).toHaveBeenCalled();
  });

  it('should onNewRecordNameKeyDown Enter', () => {
    const onNewRecordOK = spyOn(component, 'onNewRecordOK');
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onNewRecordNameKeyDown(event);
    expect(onNewRecordOK).toHaveBeenCalled();
  });

  it('should onNewLabEqNameKeyDown Escape', () => {
    const onNewLabEqDbCancel = spyOn(component, 'onNewRecordCancel');
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    component.onNewRecordNameKeyDown(event);
    expect(onNewLabEqDbCancel).toHaveBeenCalled();
  });

  it('should onClickOutside', () => {
    component.tables[0].selectedId = '1';
    component.onClickOutside(TableId.trades);
    expect(component.tables[0].selectedId).toBeUndefined();
  });

  it('should doFindNext', () => {
    component.tables[0].selectedId = '1';
    component.doFindNext(TableId.trades, 'e');
    expect(component.tables[0].selectedId).toBe('2'); //name: Programmer
    component.doFindNext(TableId.trades, 'e');
    expect(component.tables[0].selectedId).toBe('1'); //code: test

    component.tables[0].matchWholeWord = true;
    component.doFindNext(TableId.trades, 'Programmer');
    expect(component.tables[0].selectedId).toBe('2');

    component.doFindNext(TableId.trades, 'Test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = true;
    component.tables[0].matchCase = true;
    component.doFindNext(TableId.trades, 'test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = false;
    component.tables[0].matchCase = true;
    component.doFindNext(TableId.trades, 'prog');
    expect(component.tables[0].selectedId).toBe('2');

    component.tables[0].matchWholeWord = false;
    component.tables[0].matchCase = false;
    component.doFindNext(TableId.trades, 'test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = true;
    component.tables[0].matchCase = false;
    component.doFindNext(TableId.trades, 'pr');
    expect(component.tables[0].selectedId).toBe('1');

    component.doFindNext(TableId.trades, '');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].selectedId = undefined;
    component.doFindNext(TableId.trades, 'Test');
    expect(component.tables[0].selectedId).toBe('1');
  });

  it('should doFindPrevious', () => {
    component.tables[0].selectedId = '2';
    component.doFindPrevious(TableId.trades, 'tes');
    expect(component.tables[0].selectedId).toBe('1');
    component.doFindPrevious(TableId.trades, 'pro');
    expect(component.tables[0].selectedId).toBe('2');

    component.tables[0].matchWholeWord = true;
    component.doFindPrevious(TableId.trades, 'tes');
    expect(component.tables[0].selectedId).toBe('2');

    component.doFindPrevious(TableId.trades, 'test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = true;
    component.tables[0].matchCase = true;
    component.doFindPrevious(TableId.trades, 'test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = false;
    component.tables[0].matchCase = true;
    component.doFindPrevious(TableId.trades, 'test');
    expect(component.tables[0].selectedId).toBe('1');

    component.tables[0].matchWholeWord = false;
    component.tables[0].matchCase = false;
    component.doFindPrevious(TableId.trades, 'prog');
    expect(component.tables[0].selectedId).toBe('2');

    component.tables[0].matchWholeWord = true;
    component.tables[0].matchCase = false;
    component.doFindPrevious(TableId.trades, 'z');
    expect(component.tables[0].selectedId).toBe('2');

    component.doFindPrevious(TableId.trades, '');
    expect(component.tables[0].selectedId).toBe('2');

    component.tables[0].selectedId = undefined;
    component.doFindPrevious(TableId.trades, 'Test');
    expect(component.tables[0].selectedId).toBe('1');
  });

  it('should findTextOnKeyDown Enter', () => {
    component.tables[0].showFind = true;
    fixture.detectChanges();
    const doFindNext = spyOn(component, 'doFindNext').and.callThrough();
    component.tables[0].findLogic.value = 'prog';
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.findTextOnKeyDown(TableId.trades, event);
    expect(doFindNext).toHaveBeenCalled();
    expect(component.tables[0].selectedId).toBe('2');
  });

  it('should findTextOnKeyDown F3', () => {
    component.tables[0].showFind = true;
    fixture.detectChanges();
    const doFindNext = spyOn(component, 'doFindNext').and.callThrough();
    component.tables[0].findLogic.value = 'prog';
    const event = new KeyboardEvent('keydown', { key: 'F3' });
    component.findTextOnKeyDown(TableId.trades, event);
    expect(doFindNext).toHaveBeenCalled();
    expect(component.tables[0].selectedId).toBe('2');
  });

  it('should findTextOnKeyDown shift+Enter', () => {
    const doFindPrevious = spyOn(component, 'doFindPrevious');
    component.tables[0].showFind = true;
    fixture.detectChanges();
    component.tables[0].findLogic.value = 'Test';
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true });
    component.findTextOnKeyDown(TableId.trades, event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should findTextOnKeyDown shift+F3', () => {
    const doFindPrevious = spyOn(component, 'doFindPrevious');
    component.tables[0].showFind = true;
    fixture.detectChanges();
    component.tables[0].findLogic.value = 'Test';
    const event = new KeyboardEvent('keydown', { key: 'F3', shiftKey: true });
    component.findTextOnKeyDown(TableId.trades, event);
    expect(doFindPrevious).toHaveBeenCalled();
  });

  it('should onFindNext', () => {
    const findTextIn = spyOn(component, 'findTextIn').and.callThrough();
    component.tables[0].showFind = true;
    fixture.detectChanges();
    component.tables[0].selectedId = '1';
    component.tables[0].findLogic.value = 'e';
    component.onFindNext(TableId.trades);
    expect(component.tables[0].findLogic.value).toBe('e');
    expect(findTextIn).toHaveBeenCalled();
    expect(component.tables[0].selectedId).toBe('2');
  });

  it('should onFindPrevious', () => {
    const findTextIn = spyOn(component, 'findTextIn').and.callThrough();
    component.tables[0].showFind = true;
    fixture.detectChanges();
    component.tables[0].selectedId = '1';
    component.tables[0].findLogic.value = 'e';
    component.onFindPrevious(TableId.trades);
    expect(component.tables[0].findLogic.value).toBe('e');
    expect(findTextIn).toHaveBeenCalled();
    expect(component.tables[0].selectedId).toBe('2');
  });

  it('should onmatchcaseClick', () => {
    component.onmatchcaseClick(TableId.trades);
    expect(component.tables[0].matchCase).toBe(true);
    component.onmatchcaseClick(TableId.trades);
    expect(component.tables[0].matchCase).toBe(false);
  });

  it('should onmatchwholewordClick', () => {
    component.onmatchwholewordClick(TableId.trades);
    expect(component.tables[0].matchWholeWord).toBe(true);
    component.onmatchwholewordClick(TableId.trades);
    expect(component.tables[0].matchWholeWord).toBe(false);
  });

  it('should onShowCreateModal create', () => {
    component.onShowCreateModal(TableId.trades, 'create');
    fixture.detectChanges();
    const input = document.getElementById('new-record-name-input') as HTMLInputElement;
    expect(input).toBeTruthy();
  });

  it('should onShowCreateModal edit', () => {
    component.onShowCreateModal(TableId.trades, 'edit');
    const input = document.getElementById('new-record-code-input') as HTMLInputElement;
    expect(input).toBeTruthy();
  });

  it('should onChangeNewRecordCode', () => {
    component.onShowCreateModal(TableId.trades, 'create');
    const input = document.getElementById('new-record-code-input') as HTMLInputElement;
    const errordiv = document.getElementById('new-record-code-error') as HTMLElement;

    input.value = 'test';
    component.onChangeNewRecordCode();
    let error = errordiv.innerText;
    expect(error.length > 0).toBe(true);

    input.value = 'unique';
    component.onChangeNewRecordCode();
    error = errordiv.innerText;
    expect(error.length > 0).toBe(false);
  });

  it('should onChangeNewRecordName', () => {
    component.onShowCreateModal(TableId.trades, 'create');
    const input = document.getElementById('new-record-name-input') as HTMLInputElement;
    const errordiv = document.getElementById('new-record-name-error') as HTMLElement;

    input.value = 'tester';
    component.onChangeNewRecordName();
    let error = errordiv.innerText;
    expect(error.length > 0).toBe(false);

    input.value = 'test';
    component.onChangeNewRecordName();
    error = errordiv.innerText;
    expect(error.length > 0).toBe(false);
  });

  it('should onDoubleClickRow', () => {
    const edit = spyOn(component, 'editSelectedRecord').and.callThrough();
    component.onDoubleClickRow(TableId.trades, '1');
    expect(component.tables[0].selectedId).toBe('1');
    expect(edit).toHaveBeenCalled();
  });

  it('should onKeyDownTable', () => {
    const edit = spyOn(component, 'editSelectedRecord').and.callThrough();
    let event = new KeyboardEvent('keydown', { key: 'ArrowDown' });
    component.tables[0].selectedId = '1';
    component.onKeyDownTable(TableId.trades, event);
    expect(component.tables[0].selectedId).toBe('2');
    component.onKeyDownTable(TableId.trades, event);
    expect(component.tables[0].selectedId).toBe('2');

    event = new KeyboardEvent('keydown', { key: 'ArrowUp' });
    component.onKeyDownTable(TableId.trades, event);
    expect(component.tables[0].selectedId).toBe('1');
    component.onKeyDownTable(TableId.trades, event);
    expect(component.tables[0].selectedId).toBe('1');

    event = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true });
    component.onKeyDownTable(TableId.trades, event);
    expect(component.tables[0].showFind).toBe(true);

    event = new KeyboardEvent('keydown', { key: 'Enter' });
    component.onKeyDownTable(TableId.trades, event);
    expect(edit).toHaveBeenCalled();
  });
});
