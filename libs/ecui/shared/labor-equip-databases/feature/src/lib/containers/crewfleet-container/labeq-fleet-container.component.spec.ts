import { ComponentFixture, TestBed } from "@angular/core/testing";

import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqTradeDto, LabEqCrewDto, LabEqDbsFacade } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { LaborEquipDatabasesConfig } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { SnackbarService, UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { UtilsCommonModule } from "@hcworkspace/ecui/utils-common";
import { MockComponent } from "ng-mocks";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqFleetContainerComponent } from "./labeq-fleet-container.component";
import { FeatureFlagsApi } from "@hcworkspace/shared/feature-flags/api";

describe(LabEqFleetContainerComponent.name, () => {
    let component: LabEqFleetContainerComponent;
    let fixture: ComponentFixture<LabEqFleetContainerComponent>;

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

    const featureFlagsApiStub = {
        get featureFlagData$() { return of({ Twine_LaborRate: true }) },
        get flagsLoaded$() { return of(true) }
    };

    beforeEach(async () => {
        TestBed.configureTestingModule({
            declarations: [
              LabEqFleetContainerComponent,
                MockComponent(LabEqFleetContainerComponent)
            ],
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
                RouterTestingModule.withRoutes([{ path: "labor/crews/c1", component: LabEqFleetContainerComponent }]),
                StoreModule.forRoot({})
            ],
            providers: [
                        { provide: Store },
                { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
                { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
                { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
                { provide: SnackbarService, useFactory: () => snackBarServiceStub },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LabEqFleetContainerComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it("should create the component", () => {
        expect(component).toBeTruthy();
    });

    it("should call updateCrew when onUpdateFleet", () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.onUpdateFleet(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });

    it("should call updateFleet when onUpdateFleet", () => {
        const facadeStub = TestBed.inject(LabEqDbsFacade);
        const facadeStubSpy = spyOn(facadeStub, "updateCrew");
        const item = <LabEqCrewDto>{
            id: "test-1",
            name: "test-item-name",
            code: "item-code"
        }
        component.onUpdateFleet(item);
        expect(facadeStubSpy).toHaveBeenCalledWith(<LabEqCrewDto>item);
    });


    it("should filterPieces", () => {
      component.allPieces = undefined;
      component.fleet = undefined;
      component.pieces = undefined;

      component.filterPieces();
      expect(component.pieces.length).toBe(0);

      component.fleet = new LabEqCrewDto();
      component.fleet.databaseId = "123";
      component.filterPieces();
      expect(component.pieces.length).toBe(0);

      let piece = new LabEqTradeDto();
      piece.databaseId = "123";
      component.allPieces = [piece];

      component.filterPieces();
      expect(component.pieces.length).toBe(1);
    });


    it("should fleetsLoaded", () => {
      component.fleet = undefined;

      component.fleetsLoaded("123", []);
      expect(component.fleet).toBeUndefined();

      component.fleet = new LabEqCrewDto();
      component.fleet.id = "123";
      component.fleetsLoaded("123", []);
      expect(component.fleet).toBeFalsy();

      component.ngOnInit();
      component.ngOnDestroy();

      component.initData("");
      component.initData("123");

      let fleet = new LabEqCrewDto();
      fleet.id = "123";
      component.fleetsLoaded("123", [fleet]);
      expect(component.fleet).toBe(fleet);

    });
});