import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { LabEqBlendedRateTableDto, LabEqCrewDto, LabEqDbDto, LabEqDbsFacade, LabEqTradeDto, LabEqRateTableDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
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
    fixture = TestBed.createComponent(LabEqDatabaseTablesContainer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onTradeCreateItem', () => {
    it('should call createTrade when OnTradeCreateItem', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createTrade');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.database = selectedDb;
      component.onTradeCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqTradeDto>item);
    });
  });

  describe('onTradeUpdateItem', () => {
    it('should call updateTrade when OnUpdateItem', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateTrade');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onTradeUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqTradeDto>item);
    });
  });

  describe('onTradeDeleteItem', () => {
    it('should call deleteTrade when OnTradeDeleteItem', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'deleteTrade');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onTradeDeleteItem(item.id);
      expect(facadeStubSpy).toHaveBeenCalledWith(item.id);
    });
  });


  describe('onTableToggleClicked', () => {
    it('should execute without throwing when toggling a table', () => { // COVERAGE_ONLY
      component.onTableToggleClicked(TableType.trades);
    });
  });

  describe('onBackToDbClicked', () => {
    it('should navigate back to the database list when clicked', () => { // COVERAGE_ONLY
      component.onBackToDbClicked();
    });
  });

  describe('onCrewCreateItem', () => {
    it('should call createLabEqCrew when OnCrewCreateItem', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createCrew');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onCrewCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });
  });

  describe('onCrewUpdateItem', () => {
    it('should call updateLabEqCrew when OnCrewUpdateItem', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateCrew');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onCrewUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });
  });

  describe('onCrewDeleteItem', () => {
    it('should call deleteLabEqCrewById when OnCrewDeleteItem', () => {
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
    it('should call BlendedRateTable when OnBlendedRateTableCreate', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createBlendedRateTable');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onBlendedRateTableCreate(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqBlendedRateTableDto>item);
    });
  });

  describe('onBlendedRateTableUpdate', () => {
    it('should call updateLabEqCrew when OnBlendedRateTableUpdate', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateBlendedRateTable');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onBlendedRateTableUpdate(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqBlendedRateTableDto>item);
    });
  });

  describe('onBlendedRateTableDelete', () => {
    it('should call deleteLabEqCrewById when OnBlendedRateTableDelete', () => {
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
    it('should call createLabEqRateTable when OnRateTableCreate', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'createRateTable');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      const updatedItem = item as LabEqRateTableDto;
      component.onRateTableCreateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqRateTableDto>item);
      expect(updatedItem.baseRateColumns.length).toBe(2);
      expect(updatedItem.userRateColumns.length).toBe(3);
      expect(updatedItem.userRateColumns[0].name).toBe(component.defaultColumnDisplayName("userRate", 1));
    });
  });

  describe('onRateTableUpdateItem', () => {
    it('should call updateLabEqRateTable when OnRateTableUpdate', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, 'updateRateTable');
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.onRateTableUpdateItem(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqRateTableDto>item);
    });
  });

  describe('onRateTableDeleteItem', () => {
    it('should call deleteRateTableById when OnRateTableDelete', () => {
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
    it('should clear unrelated selected rows when another table is selected', () => {
      const translocoServiceStub = TestBed.inject(TranslocoService);
      const item = <LabEqItem>{
        id: 'test-1',
        name: 'test-item-name',
        code: 'item-code'
      }
      component.blendTable = new LabEqDbTableDefinition(TableType.blends, translocoServiceStub, undefined);
      component.blendTable.selectedRow = new LabEqItemRow(TableType.blends, item);
      component.selectedTableRow(new LabEqDbTableDefinition(TableType.crews, translocoServiceStub, undefined));
      expect(component.blendTable.selectedRow).toBe(undefined);

      component.tradesTable = new LabEqDbTableDefinition(TableType.trades, translocoServiceStub, undefined);
      component.crewsTable = new LabEqDbTableDefinition(TableType.crews, translocoServiceStub, undefined);
      component.rateTablesTable = new LabEqDbTableDefinition(TableType.rateTables, translocoServiceStub, undefined);
      component.blendTable = new LabEqDbTableDefinition(TableType.blends, translocoServiceStub, undefined);
      component.selectedTableRow(new LabEqDbTableDefinition(TableType.trades, translocoServiceStub, undefined));
      expect(component.crewsTable.selectedRow).toBe(undefined);
      expect(component.rateTablesTable.selectedRow).toBe(undefined);
      expect(component.blendTable.selectedRow).toBe(undefined);
    });
  });

  describe('validateDatabaseNameKey', () => {
    it('should validate DatabaseName onKey', ()=> {
      component.databaseNameLogic.value = undefined;
      expect(component.databaseNameLogic.errorCode).toBe('');

      component.databaseNameLogic.value = 'Database Name';
      expect(component.databaseNameLogic.validatorKey()).toBeTruthy();

      component.databaseNameLogic.value = 'Just validating the database name weather it has eighty characters of length or not ';
      expect(component.databaseNameLogic.validatorKey()).toBeFalsy();
    });
  });

  describe('validateDatabaseNameBlur', () => {
    it('should validate DatabaseName onBlur', ()=> {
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
    it('should update the database name when changed', () => {
      let database = new LabEqDbDto();
      database.id = '1';
      database.name = 'DB 1';
      component.database = database;
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(facadeStub, 'updateLabEqDb');
      component.onDatabaseNameChanged();
      expect(spy).toHaveBeenCalledWith(database);
    });
  });


});