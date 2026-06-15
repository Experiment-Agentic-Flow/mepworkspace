import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqTradeDto, LabEqRateTableDto, LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { LaborEquipDatabasesConfig } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { SnackbarService, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { LabEqDbTableComponent } from '../../components/labeq-db-table/labeq-db-table.component';
import { LabEqItem } from '../../models/lab-eq-item.interface';
import { LabEqItemRow } from '../../models/lab-eq-item-row';
import { MockComponent } from 'ng-mocks';
import { LabEqDatabaseTablesContainer } from './db-tables-container';
import { LabEqDbTableDefinition, TableType } from "../../models/tables";
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe(LabEqDatabaseTablesContainer.name, () => {
  let component: LabEqDatabaseTablesContainer;
  let fixture: ComponentFixture<LabEqDatabaseTablesContainer>;

  const selectedDb = new LabEqDbDto();
  selectedDb.id = 'test-id',
  selectedDb.name = 'DB',
  selectedDb.isDeleted = false

  const LabEqDbFacadeStub = <any>{
    get databases$() {
      return of([]);
    },

    get allTrades$() {
      return of([]);
    },

    get allCrews$() {
      return of([]);
    },

    get allRateTables$() {
      return of([]);
    },


    get selectedDbId$() {
      return of('test-id');
    },

    get selectedDb$() {
      return of(selectedDb);
    },

    get deletedTrade$() {
      return of([]);
    },
    updateLabEqDb: () => { },
    setSelectedDbID: () => { },

    createTrade: () => { },
    updateTrade: () => { },
    deleteTrade: () => { },

    createCrew: () => { },
    updateCrew: () => { },
    deleteCrewById: () => { },

    createBlendedRateTable: () => { },
    updateBlendedRateTable: () => { },
    deleteBlendedRateTableById: () => { },

    createRateTable: () => { },
    updateRateTable: () => { },
    deleteRateTableById: () => { },
    setSelectedRateTableId: () => {}
  };

  const snackBarServiceStub = <any>{
    show() { },
    clearEntry() { }
  };

  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({ Twine_LaborRateTables: true })
    },
    get flagsLoaded$() {
      return of(true)
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UtilsCommonModule,
        UiCommonModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
        LabEqDatabaseTablesContainer,
        MockComponent(LabEqDbTableComponent)
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: 'http://localhost:49792/labeqdbs' } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(LabEqDatabaseTablesContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setDatabase', () => {
    it('should update state and call setBreadcrumbs when a database is provided', () => {
      const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
      const setupTitleBarItemSpy = jest.spyOn(component, 'setupTitleBarItem');
      const database = new LabEqDbDto();
      database.id = 'db-1';
      database.name = 'Labor DB';
      database.type = LabEqType.Labor;

      component.setDatabase(database);

      expect(component.database?.name).toBe(database.name);
      expect(component.databaseNameLogic.value).toBe(database.name);
      expect(component.isEquipment).toBe(false);
      expect(setupTitleBarItemSpy).toHaveBeenCalledTimes(1);
      expect(setBreadcrumbsSpy).toHaveBeenCalledTimes(1);
    });

    it('should not update state or set breadcrumbs when undefined is provided', () => {
      const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');
      const previousDatabase = component.database;

      component.setDatabase(undefined);

      expect(component.database).toBe(previousDatabase);
      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should initialize table definitions', () => {
      const setBreadcrumbsSpy = jest.spyOn(component, 'setBreadcrumbs');

      component.ngOnInit();

      expect(setBreadcrumbsSpy).not.toHaveBeenCalled();
      expect(component.tradesTable).toBeTruthy();
      expect(component.crewsTable).toBeTruthy();
      expect(component.rateTablesTable).toBeTruthy();
      expect(component.blendTable).toBeTruthy();
    });
  });

  describe('onTradeCreateItem', () => {
    it('should call createTrade with databaseId set when onTradeCreateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createTrade');
      const item = <LabEqTradeDto>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.database = selectedDb;
      component.onTradeCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
      expect(item.databaseId).toBe(selectedDb.id);
    });
  });

  describe('onTradeUpdateItem', () => {
    it('should call updateTrade with item when onTradeUpdateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateTrade');
      const item = <LabEqTradeDto>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onTradeUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('onTradeDeleteItem', () => {
    it('should call deleteTrade and set tableLoading to true when onTradeDeleteItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'deleteTrade');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onTradeDeleteItem(item.id);
      expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
      expect(component.tableLoading).toBe(true);
    });
  });


  describe('onBackToDbClicked', () => {
    it('should navigate back to the database list when clicked', () => { // COVERAGE_ONLY
      component.onBackToDbClicked();
    });
  });

  describe('onCrewCreateItem', () => {
    it('should call createCrew with databaseId set when onCrewCreateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createCrew');
      const item = <LabEqCrewDto>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.database = selectedDb;
      component.onCrewCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
      expect(item.databaseId).toBe(selectedDb.id);
    });
  });

  describe('onCrewUpdateItem', () => {
    it('should call updateCrew with item when onCrewUpdateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateCrew');
      const item = <LabEqCrewDto>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onCrewUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('onCrewDeleteItem', () => {
    it('should call deleteCrewById with id when onCrewDeleteItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'deleteCrewById');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onCrewDeleteItem(item.id);
      expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });
  });

  describe('onBlendedRateTableCreate', () => {
    it('should call createBlendedRateTable with databaseId set when onBlendedRateTableCreate is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createBlendedRateTable');
      const item = {
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      } as any as LabEqRateTableDto;
      component.database = selectedDb;
      component.onBlendedRateTableCreate(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
      expect(item.databaseId).toBe(selectedDb.id);
    });
  });

  describe('onBlendedRateTableUpdate', () => {
    it('should call updateBlendedRateTable with item when onBlendedRateTableUpdate is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateBlendedRateTable');
      const item = {
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }  as any as LabEqRateTableDto;
      component.onBlendedRateTableUpdate(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('onBlendedRateTableDelete', () => {
    it('should call deleteBlendedRateTableById with id when onBlendedRateTableDelete is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'deleteBlendedRateTableById');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onBlendedRateTableDelete(item.id);
      expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });
  });

  describe('onRateTableCreateItem', () => {
    it('should call createRateTable with default columns and databaseId set when onRateTableCreateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createRateTable');
      const item = <LabEqRateTableDto><unknown>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.database = selectedDb;
      component.onRateTableCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
      expect(item.databaseId).toBe(selectedDb.id);
      expect(item.baseRateColumns.length).toBe(2);
      expect(item.userRateColumns.length).toBe(3);
      expect(item.userRateColumns[0].name).toBe(component.defaultColumnDisplayName("userRate", 0));
    });
  });

  describe('onRateTableUpdateItem', () => {
    it('should call updateRateTable with item when onRateTableUpdateItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateRateTable');
      const item = {
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      } as any as LabEqRateTableDto;
      component.onRateTableUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('onRateTableDeleteItem', () => {
    it('should call deleteRateTableById with id when onRateTableDeleteItem is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'deleteRateTableById');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onRateTableDeleteItem(item.id);
      expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });
  });

  describe('selectedTableRow', () => {
    it('should clear unrelated selected rows and preserve the active table row when selectedTableRow is called', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.blendTable = new LabEqDbTableDefinition(TableType.blends, translocoServiceStub, snackBarServiceStub);
      component.blendTable.selectedRow = new LabEqItemRow(TableType.blends, item);
      component.selectedTableRow(new LabEqDbTableDefinition(TableType.crews, translocoServiceStub, snackBarServiceStub));
      expect(component.blendTable.selectedRow).toBe(undefined);

      component.tradesTable = new LabEqDbTableDefinition(TableType.trades, translocoServiceStub, snackBarServiceStub);
      component.crewsTable = new LabEqDbTableDefinition(TableType.crews, translocoServiceStub, snackBarServiceStub);
      component.rateTablesTable = new LabEqDbTableDefinition(TableType.rateTables, translocoServiceStub, snackBarServiceStub);
      component.blendTable = new LabEqDbTableDefinition(TableType.blends, translocoServiceStub, snackBarServiceStub);
      const tradesRow = new LabEqItemRow(TableType.trades, item);
      component.tradesTable.selectedRow = tradesRow;
      component.selectedTableRow(new LabEqDbTableDefinition(TableType.trades, translocoServiceStub, snackBarServiceStub));
      expect(component.crewsTable.selectedRow).toBe(undefined);
      expect(component.rateTablesTable.selectedRow).toBe(undefined);
      expect(component.blendTable.selectedRow).toBe(undefined);
      expect(component.tradesTable.selectedRow).toBe(tradesRow);
    });
  });

  describe('validateDatabaseNameKey', () => {
    it('should return falsy when name exceeds max length and truthy when name is valid when validating on key press', ()=> {
      component.databaseNameLogic.value = '';
      expect(component.databaseNameLogic.errorCode).toBe('');

      component.databaseNameLogic.value = 'Database Name';
      expect(component.databaseNameLogic.validatorKey()).toBeTruthy();

      component.databaseNameLogic.value = 'Just validating the database name weather it has eighty characters of length or not ';
      expect(component.databaseNameLogic.validatorKey()).toBeFalsy();
    });
  });

  describe('validateDatabaseNameBlur', () => {
    it('should enforce length limits and detect duplicate names when validating on blur', ()=> {
      component.databaseNameLogic.value = '';
      expect(component.databaseNameLogic.validatorBlur()).toBeFalsy();

      let database = new LabEqDbDto();
      database.id = '1';
      database.name = 'DB 1'

      let database2 = new LabEqDbDto();
      database2.id = '2';
      database2.name = 'DB 2'

      component.databases = [database, database2];
      component.database = database;

      component.databaseNameLogic.value = 'Database Name';
      expect(component.databaseNameLogic.validatorBlur()).toBeTruthy();

      component.databaseNameLogic.value = 'Just validating the database name weather it has eighty characters of length or not ';
      expect(component.databaseNameLogic.validatorBlur()).toBeFalsy();

      component.databaseNameLogic.value = '1';
      expect(component.databaseNameLogic.validatorBlur()).toBeFalsy();
      expect(component.databaseNameLogic.errorCode).toBe('fieldMustBeMoreChars');

      component.databaseNameLogic.value = 'db 1';
      expect(component.databaseNameLogic.validatorBlur()).toBeTruthy();

      component.databaseNameLogic.value = 'DB 2';
      expect(component.databaseNameLogic.validatorBlur()).toBeFalsy();

    });
  });


  describe('general', () => {
    it('should do something when OnXYZDuplicateItem', () => { // COVERAGE_ONLY
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onTradeDuplicateItem(item);
      component.onCrewDuplicateItem(item);
      component.onRateTableDuplicateItem(item);
    });

    it('should do something when OnXYZEditItem', () => { // COVERAGE_ONLY
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onCrewEditItem(item);
      component.onRateTableUpdateItem(item);
    });
  });

  describe('onDatabaseNameChanged', () => {
    it('should update database name and call updateLabEqDb when onDatabaseNameChanged is called', () => {
      let database = new LabEqDbDto();
      database.id = '1';
      database.name = 'DB 1';
      component.database = database;
      component.databaseNameLogic.value = 'New Name';
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(facadeStub, 'updateLabEqDb');
      component.onDatabaseNameChanged();
      expect(database.name).toBe('New Name');
      expect(spy).toHaveBeenCalledWith(database);
    });
  });


});