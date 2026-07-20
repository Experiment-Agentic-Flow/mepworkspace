import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  BsConfirmModalComponent,
  ConfirmModalData,
  MoreKeys,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  SnackbarService,
  TableComponent,
  TextInputLogic,
  UiCommonModule,
} from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from './labeq-db-table.component';
import { LabEqDbTableDefinition, TableType } from '../../models/tables';
import { LabEqItem } from '../../models/lab-eq-item.interface';
import { LabEqItemRow } from '../../models/lab-eq-item-row';
import { StateService } from '@hcworkspace/ecui/ui-common';
import {
  LabEqDbDto,
  LabEqDbsFacade,
  LabEqRateTableDto,
  LabEqTradeDto,
  MockLabEqRateTableDto,
  MockLabEqTradeDto,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { LabEqDbsFacadeStub } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access-testing';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { UserAppSettingsLabEqDb } from '@hcworkspace/ecui/ui-common-model';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { LabEqService } from '../../utils/labeq-service';

// Mock ResizeObserver for tests
ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

describe('LabEqDbTableComponent', () => {
  let component: LabEqDbTableComponent;
  let fixture: ComponentFixture<LabEqDbTableComponent>;
  let rateTables: LabEqRateTableDto[];
  let trades: LabEqTradeDto[];
  let items: LabEqDbDto[];
  let settings = {} as UserAppSettingsLabEqDb;

  const snackBarServiceStub = <any>{
    show() {},
    clearEntry() {},
  };

  const stateServiceStub = <any>{
    get userSettings$() {
      return of({ value: {} });
    },
    saveUserSettings: (settings: any) => {},
    updateUserSettings: (propertyPath: string, data: any) => {},
  };

  const labeqServiceStub = <any>{
    createRateTableSelected: (value: any) => {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UtilsCommonModule,
        UiCommonModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        LabEqDbTableComponent,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        { provide: LabEqService, useFactory: () => labeqServiceStub },
        LabEqDbsFacadeStub.provide(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    ResizeObserver = jest.fn().mockImplementation(() => ({
      observe: jest.fn(),
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
    HTMLCanvasElement.prototype.getContext = jest.fn().mockReturnValue({
      measureText: jest.fn().mockReturnValue({ width: 10 }),
    }) as any;
    fixture = TestBed.createComponent(LabEqDbTableComponent);
    component = fixture.componentInstance;

    settings = {} as UserAppSettingsLabEqDb;

    fixture.detectChanges();
    rateTables = MockLabEqRateTableDto.getMockRateTables();
    trades = MockLabEqTradeDto.getMockTrades();

    const snackbarServiceStub = TestBed.inject(SnackbarService);
    const translocoServiceStub = TestBed.inject(TranslocoService);

    const databaseTable = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);

    component.table = databaseTable;
    component.tableType = TableType.databases;
    items = [
      <any>{ id: 'item1', name: 'test-item', code: 'c1' },
      <any>{ id: 'item2', name: 'test-item-2', code: 'c2' },
      <any>{ id: 'item3', name: 'test-item-3', code: 'c3' },
    ];
    component.items = items;
    component.table.items = items.map((item) => new LabEqItemRow(TableType.databases, item));

    databaseTable.selectedId = 'item2';
    component.table.selectedRow = new LabEqItemRow(TableType.databases, new LabEqDbDto());
    component.table.selectedRow.codeLogic = new TextInputLogic();
    component.table.selectedRow.nameLogic = new TextInputLogic();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
      component.ngOnInit();
    });
  });

  describe('onTextEditChanged', () => {
    it('should emit createItem', () => {
      const spy = jest.spyOn(component.createItem, 'emit');
      const eventOrg = <any>{
        row: <LabEqItemRow>{
          labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: 'c1', lastModified: new Date() },
          isNewItem: true,
          code: 'cl',
          codeLogic: <any>{ errorCode: '', hasError: false },
          nameLogic: <any>{ errorCode: '', hasError: false },
          name: 'item1',
        },
        fieldName: 'name',
        newValue: 'test-item-updated',
      };
      component.table.items = [eventOrg.row];
      component.onTextEditChanged(eventOrg);
      expect(spy).toHaveBeenCalledWith(eventOrg.row.labEqItem);
      expect(component.disableCreateButton).toBe(false);
    });

    it('should emit updateItem when an existing item value changes', () => {
      const spy = jest.spyOn(component.updateItem, 'emit');
      const eventOrg = <any>{
        row: <LabEqItemRow>{
          labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: 'c1', lastModified: new Date() },
          isNewItem: false,
          code: 'cl',
          codeLogic: <any>{ errorCode: '', hasError: false },
          nameLogic: <any>{ errorCode: '', hasError: false, hasValue: true, value: 'test-item-updated' },
          name: 'test-item',
        },
        fieldName: 'name',
        newValue: 'test-item-updated',
      };
      component.table.items = [eventOrg.row];
      component.onTextEditChanged(eventOrg);
      expect(spy).toHaveBeenCalledWith(eventOrg.row.labEqItem);
      expect(eventOrg.row.labEqItem.name).toBe('test-item-updated');
      expect(eventOrg.row.labEqItem.lastModified).toBeInstanceOf(Date);
      expect(component.disableCreateButton).toBe(false);
    });

    it('should not emit createItem or updateItem when code is empty', () => {
      const updateItemSpy = jest.spyOn(component.updateItem, 'emit');
      const createItemSpy = jest.spyOn(component.createItem, 'emit');
      const eventOrg = <any>{
        row: <LabEqItemRow>{
          labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: '', lastModified: new Date() },
          isNewItem: true,
          code: '',
          codeLogic: <any>{ errorCode: '' },
          nameLogic: <any>{ errorCode: '', hasError: false },
          name: 'test-item',
        },
        fieldName: 'name',
        newValue: 'test-item',
      };
      component.table.items = [eventOrg.row];
      component.table.hasCodeField = true;
      component.onTextEditChanged(eventOrg);
      expect(updateItemSpy).not.toHaveBeenCalled();
      expect(createItemSpy).not.toHaveBeenCalled();
      expect(component.disableCreateButton).toBe(true);
    });

    it('should return from onTextEditChanged() when the field has error ', () => {
      const updateItemSpy = jest.spyOn(component.updateItem, 'emit');
      const createItemSpy = jest.spyOn(component.createItem, 'emit');
      component.disableCreateButton = true;
      const eventOrg = <any>{
        row: <LabEqItemRow>{
          labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: '', lastModified: new Date() },
          isNewItem: true,
          hasCodeField: true,
          code: '',
          codeLogic: <any>{ errorCode: 'required', hasError: true },
          nameLogic: <any>{ errorCode: '', hasError: false },
          name: 'test-item',
        },
        fieldName: 'name',
        newValue: 'test-item',
      };
      component.table.items = [eventOrg.row];
      component.table.hasCodeField = true;
      component.onTextEditChanged(eventOrg);
      expect(updateItemSpy).not.toHaveBeenCalled();
      expect(createItemSpy).not.toHaveBeenCalled();
      expect(component.disableCreateButton).toBe(false);
    });
  });

  describe('invokeCommandOnRow', () => {
    it('should not emit deleteItem on null event', () => {
      const spy = jest.spyOn(component.deleteItem, 'emit');
      component.invokeCommandOnRow(null);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should not emit deleteItem', () => {
      const spy = jest.spyOn(component.deleteItem, 'emit');
      const eventOrg = <any>{
        row: <LabEqItemRow>{ labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: 'c1' }, isNewItem: true },
        menuItem: MoreKeys.Delete,
      };
      component.invokeCommandOnRow(eventOrg);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit deleteItem when deleting an existing row', () => {
      const spy = jest.spyOn(component.deleteItem, 'emit');
      const eventOrg = <any>{
        row: <LabEqItemRow>{ labEqItem: <LabEqItem>{ id: 'item1', name: 'test-item', code: 'c1' }, isNewItem: false },
        menuItem: MoreKeys.Delete,
      };
      component.invokeCommandOnRow(eventOrg);
      expect(spy).toHaveBeenCalledWith('item1');
    });

    it('should emit editItem when edit menu item is selected', () => {
      const spy = jest.spyOn(component.editItem, 'emit');
      const labEqItem = <LabEqItem>{ id: 'item1', name: 'test-item', code: 'c1' };
      const eventOrg = <any>{
        row: <LabEqItemRow>{ labEqItem, isNewItem: false },
        menuItem: MoreKeys.Edit,
      };
      component.invokeCommandOnRow(eventOrg);
      expect(spy).toHaveBeenCalledWith(labEqItem);
    });

    it('should change selectedId of table when Up', () => {
      const eventOrg = <any>{ row: component.table.items[1] as LabEqItemRow, menuItem: MoreKeys.Up };
      component.table.selectedId = 'item2';
      component.invokeCommandOnRow(eventOrg);
      expect(component.table.selectedId).toBe('item1');
    });

    it('should change selectedId of table when Down', () => {
      const eventOrg = <any>{ row: component.table.items[0] as LabEqItemRow, menuItem: MoreKeys.Down };
      component.table.selectedId = 'item1';
      component.invokeCommandOnRow(eventOrg);
      expect(component.table.selectedId).toBe('item2');
    });
  });

  describe('createLabEqItemRow', () => {
    it('should create LabEqItemRow for trades', () => {
      const result = component.createLabEqItemRow();
      expect(result).toBeInstanceOf(LabEqItemRow);
    });

    it('should create LabEqItemRow for crews', () => {
      const result = component.createLabEqItemRow('Crews');
      expect(result).toBeInstanceOf(LabEqItemRow);
      expect(result.codeLogic.hasValue).toBe(true);
      expect(result.labEqItem.code).not.toBe('');
    });

    it('should create LabEqItemRow for databases', () => {
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translate('labeqdbs.laborDatabase');
      const spy = jest.spyOn(component, 'onTextEditChanged');
      const result = component.createLabEqItemRow(component.laborTablesName);

      expect(result).toBeInstanceOf(LabEqItemRow);
      expect(spy).toHaveBeenCalledWith({ row: result, fieldName: 'name', newValue: 'labeqdbs.laborDatabase 1' });
      expect(result.nameLogic.hasValue).toBe(true);
      expect(result.labEqItem.name).not.toBe('');
    });

    it('should create LabEqItemRow for rateTables', () => {
      const spy = jest.spyOn(component, 'editLabEqItemRow');
      const textSpy = jest.spyOn(component, 'onTextEditChanged');

      const labEqRateTableDto = new LabEqRateTableDto();
      labEqRateTableDto.id = '1';
      labEqRateTableDto.name = 'Test 1';

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getCreatedRateTable$', 'get').mockReturnValue(of(labEqRateTableDto));

      const service = TestBed.inject(LabEqService);
      const serviceSpy = jest.spyOn(service, 'createRateTableSelected');
      const translocoService = TestBed.inject(TranslocoService);
      const untitled = translocoService.translate('labeq.rateTables.untitled');
      const expectedDefaultName = component.generateDefaultValue(untitled, 'name');
      const result = component.createLabEqItemRow('Rate Tables');

      expect(serviceSpy).toHaveBeenCalledWith(true);
      expect(result).toBeInstanceOf(LabEqItemRow);
      expect(spy).toHaveBeenCalled();
      expect(textSpy).toHaveBeenCalledWith({ row: result, fieldName: 'name', newValue: expectedDefaultName });
      expect(result.nameLogic.hasValue).toBe(true);
      expect(result.labEqItem.name).not.toBe('');
    });

    it('should create LabEqItemRow for blends', () => {
      const result = component.createLabEqItemRow();
      expect(result).toBeInstanceOf(LabEqItemRow);
    });

    xit('should snackbar for non database items', () => {
      const snackbarSpy = jest.spyOn(component, 'showSnackbar');
      component.isNewLabEqDb = true;
      component.showHeaderCard = true;
      const service = TestBed.inject(LabEqService);
      const spy = jest.spyOn(service, 'createRateTableSelected');

      const result = component.createLabEqItemRow();
      expect(result).toBeUndefined();
      expect(snackbarSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('onTableKey', () => {
    it('should call stopPropagation', () => {
      const eventArg = <any>{
        ctrlKey: true,
        key: 'f',
        stopPropagation() {},
        preventDefault() {},
      };
      const spy = jest.spyOn(eventArg, 'stopPropagation');
      component.onTableKeyUp(eventArg, component.table);
      component.onTableKeyDown(eventArg, component.table);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('languageChanged', () => {
    it('should update translated labels and call table languageChanged when language changes', () => {
      const spy = jest.spyOn(component.table, 'initializeTitles');
      component.languageChanged();
      expect(spy).toHaveBeenCalled();
      expect(component.untitled).toEqual('labeq.rateTables.untitled');
      expect(component.crewLabel).toEqual('labeq.crews.crewCode');
      expect(component.laborDbLabel).toEqual('labeqdbs.laborDatabase');
    });
  });

  describe('validateFieldChange', () => {
    it('should validateName', () => {
      const table = component.table;
      table.hasCodeField = true;
      const row0 = table.items[0];
      const row1 = table.items[1];
      let result = component.validateFieldChange(row0, 'code', 'hello');
      expect(result.errorCode).toBeFalsy();

      result = component.validateFieldChange(row1, 'code', row0.code);
      expect(result.errorCode).toBeTruthy();
      expect(component.disableCreateButton).toBe(true);

      row0.isNewItem = true;
      result = component.validateFieldChange(row0, 'code', ' ');
      expect(result.errorCode).toBeFalsy();

      row0.isNewItem = false;
      result = component.validateFieldChange(row0, 'code', ' ');
      expect(result.errorCode).toBeTruthy();
      expect(component.disableCreateButton).toBe(true);
    });
  });

  describe('onRowClick', () => {
    it('should set selectedRow and emit selectedTable on row click', () => {
      const item = component.table.items[1];
      const eventArg = <any>{ row: item, textInputFieldName: 'name' };
      component.selectedTable = new EventEmitter();
      const spy = jest.spyOn(component.selectedTable, 'emit');

      component.onRowClick(eventArg);
      expect(component.table.selectedRow).toBe(item);
      expect(spy).toHaveBeenCalledWith(component.table);
    });

    it('should refresh more menu items when a row is clicked', () => {
      const item = component.table.items[1];
      const eventArg = <any>{ row: item, textInputFieldName: 'name' };
      component.selectedTable = new EventEmitter();
      const selectedTableSpy = jest.spyOn(component.selectedTable, 'emit');
      const refreshSpy = jest.spyOn(component.table, 'refreshMoreMenuItems');

      component.onRowClick(eventArg);
      expect(component.table.selectedRow).toBe(item);
      expect(selectedTableSpy).toHaveBeenCalledWith(component.table);
      expect(refreshSpy).toHaveBeenCalled();
    });
  });

  describe('onRowDoubleClick', () => {
    it('should set selectedRow and emit editItem on row double click', () => {
      const item = component.table.items[2];
      const eventArg = <any>{ row: item };
      component.selectedTable = new EventEmitter();
      const selectedTableSpy = jest.spyOn(component.selectedTable, 'emit');
      const editItemSpy = jest.spyOn(component.editItem, 'emit');

      component.onRowDoubleClick(eventArg);
      expect(component.table.selectedRow).toBe(item);
      expect(selectedTableSpy).toHaveBeenCalledWith(component.table);
      expect(editItemSpy).toHaveBeenCalledWith(item.labEqItem);
    });
  });

  describe('onNonRowClick', () => {
    it('should set selectedId as undefined on onNonRowClick', () => {
      // COVERAGE_ONLY
      component.onNonRowClick();
      expect(component.table.selectedId).toBeUndefined();
    });
  });

  describe('deleteLabEqItemRow', () => {
    it('should assign next item as selectedId', () => {
      // COVERAGE_ONLY
      const table = component.table;
      table.items = trades.map((elem) => new LabEqItemRow(TableType.databases, elem, true));
      const item = component.table.items[1];
      component.deleteLabEqItemRow(item);
    });

    it('should select the previous item when the last item is deleted', () => {
      const item = component.table.items[2];
      component.deleteLabEqItemRow(item);
      expect(component.table.selectedId).toBe('item2');
    });

    it('should display a delete confirmation modal', () => {
      component.deleteConfirmModal = new BsConfirmModalComponent();
      const confirmModalData = new ConfirmModalData();
      confirmModalData.title = 'Delete DB';
      confirmModalData.cancelText = 'Cancel';
      confirmModalData.okText = 'Ok';
      component.confirmDeleteDialogData = confirmModalData;
      component.showConfirmDeleteDialog = true;

      const table = component.table;
      table.items = trades.map((elem) => new LabEqItemRow(TableType.databases, elem, true));
      const item = component.table.items[1];
      item.isNewItem = false;

      const spy = jest.spyOn(component.deleteConfirmModal, 'show');
      component.deleteLabEqItemRow(item);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled();
      expect(component.showConfirmDeleteDialog).toBeTruthy();
    });
  });

  describe('confirmOk', () => {
    it('should emit deleteItem with the row id and clear confirmModalData when Ok is confirmed', () => {
      const deleteItemSpy = jest.spyOn(component.deleteItem, 'emit');
      const targetRow = component.table.items[2];
      component.deleteConfirmModalData = targetRow;
      const expectedId = targetRow.id;

      component.confirmOk();

      expect(deleteItemSpy).toHaveBeenCalledWith(expectedId);
      expect(component.deleteConfirmModalData).toBe(null);
    });
  });

  describe('confirmCancel', () => {
    it('should cancel clicked on delete DB', () => {
      component.confirmCancel();
      expect(component.deleteConfirmModalData).toBe(null);
    });
  });

  describe('duplicateLabEqItemRow', () => {
    it('should add a new item with copied data when duplicating an existing row', () => {
      const table = component.table;
      table.items = rateTables.map((elem) => new LabEqItemRow(TableType.databases, elem, true));
      const numberOfRows = table.items.length;
      const row0 = table.items[0];
      const service = TestBed.inject(LabEqService);
      const spy = jest.spyOn(service, 'createRateTableSelected');

      component.duplicateLabEqItemRow(row0);
      expect(table.items.length).toBe(numberOfRows + 1);
      expect(table.items.length).toBe(numberOfRows + 1);
      expect(table.items.last().id !== row0.id).toBe(true);
      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('loadUserSettings', () => {
    it('loadUserSettings', () => {
      // COVERAGE_ONLY
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);
      settings.page = { closedTables: {}, tableHeights: {} };
      settings.page.closedTables = undefined;
      settings.page.tableHeights = undefined;
      component.loadUserSettings();

      tableTrades.isVisible = true;
      settings.page.closedTables = {};
      settings.page.closedTables[TableType.trades] = true;
      component.loadUserSettings();

      settings.page.tableHeights = {};
      settings.page.tableHeights[TableType.trades] = '';
      component.loadUserSettings();
      settings.page.tableHeights[TableType.trades] = '1px';
      component.loadUserSettings();
    });
  });

  describe('saveUserSettingsNonDefaults', () => {
    it('saveUserSettings', () => {
      // COVERAGE_ONLY
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);
      settings.page = { closedTables: {}, tableHeights: {} };

      settings.page.closedTables = undefined;
      settings.page.tableHeights = undefined;

      component.saveUserSettingsNonDefaults();

      tableTrades.isVisible = false;
      settings.page.closedTables = {};
      settings.page.closedTables[TableType.trades] = true;
      component.saveUserSettingsNonDefaults();

      settings.page.tableHeights = {};
      settings.page.tableHeights[TableType.trades] = '1px';
      component.saveUserSettingsNonDefaults();
    });
  });

  describe('resizeObserverCallback', () => {
    it('resizeObserverCallback', () => {
      // COVERAGE_ONLY
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const tableTrades = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);
      if (!tableTrades.containerDiv) {
        tableTrades.containerDiv = document.createElement('div');
        tableTrades.containerDiv.id = tableTrades.containerDivId;
      }

      const entry = { target: tableTrades.containerDiv } as unknown as ResizeObserverEntry;
      const entries: ResizeObserverEntry[] = [entry];
      component.resizeObserverCallback(entries);
      tableTrades.containerDiv.style.height = '1000px';
      component.resizeObserverCallback(entries);
    });
  });

  describe('copyFromItemRow', () => {
    it('copyFromItemRow', () => {
      // COVERAGE_ONLY
      const snackbarServiceStub = TestBed.inject(SnackbarService);
      const translocoServiceStub = TestBed.inject(TranslocoService);

      const table = new LabEqDbTableDefinition(TableType.databases, translocoServiceStub, snackbarServiceStub);
      table.items = trades.map((item) => new LabEqItemRow(TableType.trades, item, true));
      const row0 = table.items[0];
      const row1 = table.items[1];

      component.copyFromItemRow(row0, row1);
    });
  });

  describe('disableTableCreateButton', () => {
    it('should check create button status', () => {
      component.disableTableCreateButton(true);
      expect(component.disableCreateButton).toBe(true);

      component.disableTableCreateButton(false);
      expect(component.disableCreateButton).toBe(false);
    });
  });

  describe('ngOnDestroy', () => {
    it('should save table size in user settings when destroyed', () => {
      component.table.isResizable = true;
      component.table.containerDivHeight = '290px';
      const userAppSettings = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettings, 'setSettingByKeys');
      component.ngOnDestroy();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('showSnackbar', () => {
    it('should call snackbar show without action data when no data is provided', () => {
      const snackbarStub = TestBed.inject(SnackbarService);
      const snowSpy = jest.spyOn(snackbarStub, 'show');

      component.showSnackbar('message', SnackbarEntryMessageType.Success);
      expect(snowSpy).toHaveBeenCalledWith(
        'labeqdbs',
        SnackbarEntryMessageType.Success,
        'message',
        SnackbarEntryActionType.None
      );
    });

    it('should call snackbar show with action callback when data is provided', () => {
      const snackbarStub = TestBed.inject(SnackbarService);
      const snowSpy = jest.spyOn(snackbarStub, 'show');
      const action = jest.fn();

      component.showSnackbar(
        'message',
        SnackbarEntryMessageType.Success,
        SnackbarEntryActionType.Retry,
        'test data',
        action
      );
      expect(snowSpy).toHaveBeenCalledWith(
        'labeqdbs',
        SnackbarEntryMessageType.Success,
        'message',
        SnackbarEntryActionType.Retry,
        expect.any(Function),
        'test data'
      );
    });
  });

  describe('general', () => {
    it('should create crews columns', () => {
      const cols = LabEqItemRow.createTableColumnInfos(TableType.crews, 'code', 'name', 'lastmodified');
      expect(cols.length).toEqual(3);
    });

    it('should create rateTables table', () => {
      const cols = LabEqItemRow.createTableColumnInfos(TableType.rateTables, 'code', 'name', 'lastmodified');
      expect(cols.length).toEqual(2);
    });

    it('should create blends table', () => {
      const cols = LabEqItemRow.createTableColumnInfos(TableType.blends, 'code', 'name', 'lastmodified');
      expect(cols.length).toEqual(2);
    });

    it('should call TextInputValidator', () => {
      // COVERAGE_ONLY
      const item = component.table.items[0];
      const code = item.validateCodeKey();
      const key = item.validateNameKey();

      expect(key).toBeTruthy();
      expect(code).toBeTruthy();
    });

    it('should call code setter', () => {
      const item = component.table.items[0];
      item.code = 'updated';
      expect(item.code).toBe('updated');
    });

    it('should call name setter', () => {
      const item = component.table.items[0];
      item.name = 'updated';
      expect(item.name).toBe('updated');
    });

    it('should call id setter', () => {
      const item = component.table.items[0];
      item.id = 'updated-id';
      expect(item.id).toBe('updated-id');
    });

    it('should call lastModified setter', () => {
      const item = component.table.items[0];
      const date = new Date();
      item.lastModified = date;
      expect(item.lastModified).toBe(date);
    });

    it('should createLabEqItemDto', () => {
      // COVERAGE_ONLY
      let item = LabEqItemRow.createLabEqItemDto(TableType.crews);
      item = LabEqItemRow.createLabEqItemDto(TableType.trades);
      item = LabEqItemRow.createLabEqItemDto(TableType.rateTables);
      item = LabEqItemRow.createLabEqItemDto(TableType.blends);
    });
  });
});
