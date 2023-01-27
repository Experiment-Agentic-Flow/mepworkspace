import { ComponentFixture, TestBed } from "@angular/core/testing";

import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqTradeDto, LabEqCrewDto, LabEqDbsFacade } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { SnackbarService, UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { MockComponent } from "ng-mocks";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqCrewContainerComponent } from "./labeq-crew-container.component";

describe(LabEqCrewContainerComponent.name, () => {
    let component: LabEqCrewContainerComponent;
    let fixture: ComponentFixture<LabEqCrewContainerComponent>;

    const LabEqDbFacadeStub = <any>{
        get allTrades$() {
          return of([]);
        },        
        get allCrews$() {
            return of([]);
        },
        updateCrew: () => { },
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
      component.crewsLoaded("123", []);
      expect(component.crew).toBeFalsy();

      component.ngOnInit();
      component.ngOnDestroy();

      component.initData("");
      component.initData("123");


      let crew = new LabEqCrewDto();
      crew.id = "123";
      component.crewsLoaded("123", [crew]);
      expect(component.crew).toBe(crew);

    });
});