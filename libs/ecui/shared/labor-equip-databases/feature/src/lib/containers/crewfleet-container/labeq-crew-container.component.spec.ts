import { ComponentFixture, TestBed } from "@angular/core/testing";

import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqTradeDto, LabEqCrewDto, LabEqDbsFacade, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { SnackbarService, UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { MockComponent } from "ng-mocks";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqCrewContainerComponent } from "./labeq-crew-container.component";
import { Router } from "@angular/router";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";

describe(LabEqCrewContainerComponent.name, () => {
  let component: LabEqCrewContainerComponent;
  let fixture: ComponentFixture<LabEqCrewContainerComponent>;

  const selectedDb = new LabEqDbDto();
  selectedDb.id = '123';
  selectedDb.name = 'DB';
  selectedDb.isDeleted = false;

  const LabEqDbFacadeStub = <any>{
    get allTrades$() {
      return of([]);
    },
    get allCrews$() {
      return of([]);
    },
    get allRateTables$() {
      return of([]);
    },
    get allRateTableMembers$() {
      return of([]);
    },
    get selectedDb$() {
      return of(selectedDb);
    },
    get databases$() {
      return of([]);
    },
    updateCrew: () => { },
    loadAllRateTableMembers: () => { },
    setSelectedDbId: () => { }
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
    TestBed.configureTestingModule({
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
        RouterTestingModule.withRoutes([{ path: "labor/tables/test-1", component: LabEqCrewContainerComponent }]),
        StoreModule.forRoot({}),
        LabEqCrewContainerComponent,
        MockComponent(LabEqCrewContainerComponent)
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    fixture = TestBed.createComponent(LabEqCrewContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should set database from selectedDb$ and populate breadcrumbs when ngOnInit is called', () => {
      const crew = new LabEqCrewDto();
      crew.id = "1";
      crew.code = "code";
      crew.name = "test";
      crew.databaseId = "123";
      component.crew = crew;

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(labEqDbsFacade, 'selectedDb$', 'get').mockReturnValue(of(selectedDb));

      component.ngOnInit();

      expect(spy).toHaveBeenCalled();
      expect(component.database).toEqual(selectedDb);
      expect(component.breadcrumbItems.length).toBeGreaterThan(0);
    });
  });

  describe('onUpdateCrew', () => {
    it('should call facade updateCrew with the provided crew when onUpdateCrew is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, "updateCrew");
      const item = <LabEqCrewDto>{
        id: "test-1",
        name: "test-item-name",
        code: "item-code"
      };
      component.onUpdateCrew(item);
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
      expect(facadeStubSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('filterTrades', () => {
    it('should set trades to empty array when allTrades and crew are both undefined', () => {
      component.allTrades = undefined;
      component.crew = undefined;
      component.trades = undefined;

      component.filterTrades();

      expect(component.trades).toEqual([]);
    });

    it('should set trades to empty array when allTrades is undefined but crew is set', () => {
      component.allTrades = undefined;
      const crew = new LabEqCrewDto();
      crew.databaseId = "123";
      crew.name = "test";
      component.crew = crew;

      component.filterTrades();

      expect(component.trades).toEqual([]);
    });

    it('should return only trades matching crew databaseId when both allTrades and crew are set', () => {
      const crew = new LabEqCrewDto();
      crew.databaseId = "123";
      component.crew = crew;

      const matchingTrade = new LabEqTradeDto();
      matchingTrade.databaseId = "123";
      const otherTrade = new LabEqTradeDto();
      otherTrade.databaseId = "999";
      component.allTrades = [matchingTrade, otherTrade];

      component.filterTrades();

      expect(component.trades.length).toBe(1);
      expect(component.trades[0]).toBe(matchingTrade);
    });
  });

  describe('crewsLoaded', () => {
    it('should not set crew when crewId does not match any crew in the list', () => {
      component.crew = undefined;

      component.crewsLoaded("123", []);

      expect(component.crew).toBeUndefined();
    });

    it('should set crew and filter rate tables when crewId matches a crew', () => {
      const crew = new LabEqCrewDto();
      crew.id = "123";
      crew.databaseId = "123";

      const rateTable = new LabEqRateTableDto();
      rateTable.id = '1';
      rateTable.databaseId = '123';
      rateTable.name = 'rate_table_1';

      const otherRateTable = new LabEqRateTableDto();
      otherRateTable.id = '2';
      otherRateTable.databaseId = '999';

      component.allRateTable = [rateTable, otherRateTable];

      component.crewsLoaded("123", [crew]);

      expect(component.crew).toBe(crew);
      expect(component.rateTables).toEqual([rateTable]);
      expect(component.rateTables.length).toBe(1);
    });

    it('should call setSelectedDbId with crew databaseId when crewId matches a crew', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(facadeStub, 'setSelectedDbId');

      const crew = new LabEqCrewDto();
      crew.id = "123";
      crew.databaseId = "db-456";

      component.crewsLoaded("123", [crew]);

      expect(spy).toHaveBeenCalledWith("db-456");
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call setBreadcrumbs when crewId matches a crew', () => {
      const spy = jest.spyOn(component, 'setBreadcrumbs');

      const crew = new LabEqCrewDto();
      crew.id = "123";
      crew.databaseId = "123";

      component.crewsLoaded("123", [crew]);

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should load rate table members via subscription when allRateTableMembers$ emits', () => {
      const rateTableMember = new LabEqRateTableMemberDto();
      rateTableMember.id = '1';
      rateTableMember.rateTableId = 'rateTable_1';
      rateTableMember.tradeId = 'trade_1';

      const rateTableMember_1 = new LabEqRateTableMemberDto();
      rateTableMember_1.id = '2';
      rateTableMember_1.rateTableId = 'rateTable_1';
      rateTableMember_1.tradeId = 'trade_2';

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(labEqDbsFacade, 'allRateTableMembers$', 'get').mockReturnValue(of([rateTableMember, rateTableMember_1]));

      component.ngOnInit();

      expect(spy).toHaveBeenCalled();
      expect(component.selectedRateTableMembers.length).toBe(2);
    });
  });

  describe('onUpdateCrewCode', () => {
    it('should update crew code and call facade updateCrew when onUpdateCrewCode is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, "updateCrew");
      const item = <LabEqCrewDto>{
        id: "test-1",
        name: "test-item-name",
        code: "item-code"
      };
      component.crew = item;

      component.onUpdateCrewCode('new-code');

      expect(component.crew.code).toBe('new-code');
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('onUpdateCrewName', () => {
    it('should update crew name and call facade updateCrew when onUpdateCrewName is called', () => {
      const facadeStub = TestBed.inject(LabEqDbsFacade);
      const facadeStubSpy = jest.spyOn(facadeStub, "updateCrew");
      const item = <LabEqCrewDto>{
        id: "test-1",
        name: "test-item-name",
        code: "item-code"
      };
      component.crew = item;

      component.onUpdateCrewName('new-name');

      expect(component.crew.name).toBe('new-name');
      expect(facadeStubSpy).toHaveBeenCalledWith(item);
    });
  });

  describe('setBreadcrumbs', () => {
    it('should not populate breadcrumbs when database is undefined', () => {
      component.database = undefined;
      const crew = new LabEqCrewDto();
      crew.id = "1";
      crew.code = "code";
      crew.databaseId = "123";
      component.crew = crew;
      component.breadcrumbItems = [];

      component.setBreadcrumbs();

      expect(component.breadcrumbItems.length).toBe(0);
    });

    it('should not populate breadcrumbs when crew is undefined', () => {
      component.database = selectedDb;
      component.crew = undefined;
      component.breadcrumbItems = [];

      component.setBreadcrumbs();

      expect(component.breadcrumbItems.length).toBe(0);
    });

    it('should build breadcrumbs with correct database route when both database and crew are set', () => {
      component.database = selectedDb;
      const crew = new LabEqCrewDto();
      crew.id = "1";
      crew.code = "crew-code";
      crew.databaseId = "db-789";
      component.crew = crew;
      component.breadcrumbItems = [];

      component.setBreadcrumbs();

      expect(component.breadcrumbItems.length).toBe(4);
    });
  });

  describe('rateTableSelected', () => {
    it('should call loadAllRateTableMembers with the selected rate table id when rateTableSelected is called', () => {
      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const spy = jest.spyOn(labEqDbsFacade, 'loadAllRateTableMembers');

      component.rateTableSelected('rateTable_1');

      expect(spy).toHaveBeenCalledWith('rateTable_1');
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
