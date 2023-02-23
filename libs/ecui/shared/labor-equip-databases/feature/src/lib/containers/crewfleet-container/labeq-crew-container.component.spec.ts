import { ComponentFixture, TestBed } from "@angular/core/testing";

import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqTradeDto, LabEqCrewDto, LabEqDbsFacade, LabEqDbDto, LabEqRateTableDto, LabEqRateTableMemberDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { SnackbarService, UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { MockComponent } from "ng-mocks";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqCrewContainerComponent } from "./labeq-crew-container.component";
import { Router } from "@angular/router";

describe(LabEqCrewContainerComponent.name, () => {
    let component: LabEqCrewContainerComponent;
    let fixture: ComponentFixture<LabEqCrewContainerComponent>;

    const selectedDb = new LabEqDbDto();
    selectedDb.id = '123',
    selectedDb.name = 'DB',
    selectedDb.isDeleted = false
    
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
        loadAllRateTableMembers: () => { }
    };

    const snackBarServiceStub = <any>{
        show() { },
        clearEntry() { }
    };

    const licenseFacadeStub = {
        get featureFlagData$() { return of({ Twine_LaborRate: true }) },
        get flagsLoaded$() { return of(true) }
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            declarations: [
              LabEqCrewContainerComponent,
                MockComponent(LabEqCrewContainerComponent)
            ],
            imports: [
                UtilsCommonModule,
                UiCommonModule,
                FormsModule,
                HttpClientModule,
                TranslocoTestingModule,
                TranslocoLocaleModule.forRoot(),
                RouterTestingModule.withRoutes([{ path: "labor/tables/test-1", component: LabEqCrewContainerComponent }]),
                StoreModule.forRoot({})
            ],
            providers: [
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: Store },
                { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
                { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
                { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqCrewContainerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create the component", () => {
        expect(component).toBeTruthy();
    });

    it("should call updateCrew when onUpdateCrew", () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.onUpdateCrew(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });

    it("should call updateCrew when onUpdateCrew", () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.onUpdateCrew(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });


    it("should filterTrades", () => {
      component.allTrades = undefined;
      component.crew = undefined;
      component.trades = undefined;

      component.filterTrades();
      expect(component.trades.length).toBe(0);

      component.crew = new LabEqCrewDto();
      component.crew.databaseId = "123";
      component.crew.name = "test";
      component.filterTrades();
      expect(component.trades.length).toBe(0);

      let trade = new LabEqTradeDto();
      trade.databaseId = "123";
      component.allTrades = [trade];

      component.filterTrades();
      expect(component.trades.length).toBe(1);
    });


    it("should crewsLoaded", () => {
      component.crew = undefined;

      component.crewsLoaded("123", []);
      expect(component.crew).toBeUndefined();

      component.crew = new LabEqCrewDto();
      component.crew.id = "123";
      component.crew.name = "test";
      component.crewsLoaded("123", []);
      expect(component.crew).toBeFalsy();

      component.ngOnInit();
      component.ngOnDestroy();

      component.initData("");
      component.initData("123");


      let crew = new LabEqCrewDto();
      crew.id = "123";
      crew.databaseId = "123"
      let rateTable = new LabEqRateTableDto();
      rateTable.id = '1';
      rateTable.databaseId = '123'
      rateTable.name = 'rate_table_1'
      component.allRateTable = [rateTable];
      component.crewsLoaded("123", [crew]);
      expect(component.crew).toBe(crew);
      expect(component.rateTables).toEqual([rateTable]);

    });

    it('should load breadcrumb', () => {
        component.crew = undefined;

        let crew = new LabEqCrewDto();
        crew.id = "1";
        crew.code = "code";
        crew.name = "test";
        crew.databaseId = "123";

        component.crew = crew;

        const labEqDbsFacade = TestBed.inject(LabEqDbsFacade)
        const spy = spyOnProperty(labEqDbsFacade, 'selectedDb$').and.returnValue(of(selectedDb));
        component.database = selectedDb;       

        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });

    it('should update crew code', ()=> {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.crew = item;
        component.onUpdateCrewCode('test');       
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });

    it('should update crew name', ()=> {
        const spy = spyOn(component,'setBreadcrumbs'); 
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.crew = item;
        component.onUpdateCrewName('test');
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
        expect(spy).toHaveBeenCalled();
    });

    it('acquire rate table members and filter based on the chosen rate table', () => {
        let rateTableMember = new LabEqRateTableMemberDto();
        rateTableMember.id = '1';
        rateTableMember.rateTableId = 'rateTable_1';
        rateTableMember.tradeId = 'trade_1';

        let rateTableMember_1 = new LabEqRateTableMemberDto();
        rateTableMember_1.id = '1';
        rateTableMember_1.rateTableId = 'rateTable_1';
        rateTableMember_1.tradeId = 'trade_2';

        let rateTableMember_2 = new LabEqRateTableMemberDto();
        rateTableMember_2.id = '1';
        rateTableMember_2.rateTableId = 'rateTable_2';
        rateTableMember_2.tradeId = 'trade_1';

        let rateTablesMembers = [rateTableMember, rateTableMember_1, rateTableMember_2];
        const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
        const spy = spyOnProperty(labEqDbsFacade, 'allRateTableMembers$').and.returnValue(of(rateTablesMembers));
        component.rateTableSelected('rateTable_1');
        expect(spy).toHaveBeenCalled();
        expect(component.selectedRateTableMembers.length).toBe(2);
        expect(component.selectedRateTableMembers[0].tradeId).toBe('trade_1');
        expect(component.selectedRateTableMembers[1].tradeId).toBe('trade_2');
    });
});