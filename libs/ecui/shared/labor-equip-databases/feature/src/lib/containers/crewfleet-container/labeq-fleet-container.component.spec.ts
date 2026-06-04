import { ComponentFixture, TestBed } from "@angular/core/testing";

import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { StoreModule } from "@ngrx/store";
import { Store } from "@ngrx/store";
import { of } from "rxjs";
import { LabEqTradeDto, LabEqCrewDto, LabEqDbsFacade } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { TranslocoLocaleModule } from "@jsverse/transloco-locale";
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
  let labEqDbsFacade: LabEqDbsFacade;

  const labEqDbFacadeStub = <any>{
    get allTrades$() {
      return of([]);
    },
    get allCrews$() {
      return of([]);
    },
    updateCrew: jest.fn(),
  };

  const snackBarServiceStub = <any>{
    show: jest.fn(),
    clearEntry: jest.fn(),
  };

  const featureFlagsApiStub = {
    get featureFlagData$() {
      return of({ Twine_LaborRateTables: true });
    },
    get flagsLoaded$() {
      return of(true);
    }
  };

  beforeEach(async () => {
    jest.resetAllMocks();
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
        RouterTestingModule.withRoutes([{ path: "labor/crews/c1", component: LabEqFleetContainerComponent }]),
        StoreModule.forRoot({}),
        LabEqFleetContainerComponent,
        MockComponent(LabEqFleetContainerComponent)
      ],
      providers: [
        { provide: Store },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: LabEqDbsFacade, useFactory: () => labEqDbFacadeStub },
        { provide: LaborEquipDatabasesConfig, useValue: { costLibraryURI: "http://localhost:49792/labeqdbs" } },
        { provide: SnackbarService, useFactory: () => snackBarServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqFleetContainerComponent);
    component = fixture.componentInstance;
    labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
    fixture.detectChanges();
  });

  describe("component creation", () => {
    it("should create the component", () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });

    it("should set featureRateTablesAndCrews to true when Twine_LaborRateTables flag is true", () => {
      expect(component.featureRateTablesAndCrews).toBe(true);
    });
  });

  describe("onUpdateFleet", () => {
    it("should call updateCrew with the provided fleet when onUpdateFleet is called", () => {
      const item = <LabEqCrewDto>{
        id: "test-1",
        name: "test-item-name",
        code: "item-code"
      };
      component.onUpdateFleet(item);
      expect(labEqDbsFacade.updateCrew).toHaveBeenCalledWith(item);
      expect(labEqDbsFacade.updateCrew).toHaveBeenCalledTimes(1);
    });
  });

  describe("filterPieces", () => {
    it("should set pieces to empty array when allPieces is undefined", () => {
      component.allPieces = undefined;
      component.fleet = undefined;
      component.filterPieces();
      expect(component.pieces).toEqual([]);
    });

    it("should set pieces to empty array when fleet is undefined but allPieces has items", () => {
      const piece = new LabEqTradeDto();
      piece.databaseId = "123";
      component.allPieces = [piece];
      component.fleet = undefined;
      component.filterPieces();
      expect(component.pieces).toEqual([]);
    });

    it("should set pieces to empty array when no pieces match fleet databaseId", () => {
      const fleet = new LabEqCrewDto();
      fleet.databaseId = "123";
      component.fleet = fleet;
      const piece = new LabEqTradeDto();
      piece.databaseId = "456";
      component.allPieces = [piece];
      component.filterPieces();
      expect(component.pieces).toEqual([]);
    });

    it("should return only matching pieces when pieces share the fleet databaseId", () => {
      const fleet = new LabEqCrewDto();
      fleet.databaseId = "123";
      component.fleet = fleet;
      const matchingPiece = new LabEqTradeDto();
      matchingPiece.databaseId = "123";
      const nonMatchingPiece = new LabEqTradeDto();
      nonMatchingPiece.databaseId = "456";
      component.allPieces = [matchingPiece, nonMatchingPiece];
      component.filterPieces();
      expect(component.pieces.length).toBe(1);
      expect(component.pieces[0]).toBe(matchingPiece);
    });
  });

  describe("fleetsLoaded", () => {
    it("should leave fleet undefined when fleets array is empty and fleet was not set", () => {
      component.fleet = undefined;
      component.fleetsLoaded("123", []);
      expect(component.fleet).toBeUndefined();
    });

    it("should set fleet to undefined when fleets array is empty and a fleetId is provided", () => {
      component.fleet = new LabEqCrewDto();
      component.fleet.id = "123";
      component.fleetsLoaded("123", []);
      expect(component.fleet).toBeUndefined();
    });

    it("should set fleet to the matching fleet when a fleet with the given id exists in fleets", () => {
      const fleet = new LabEqCrewDto();
      fleet.id = "123";
      component.fleetsLoaded("123", [fleet]);
      expect(component.fleet).toBe(fleet);
    });

    it("should leave fleet undefined when no fleet in the array matches the given id", () => {
      const fleet = new LabEqCrewDto();
      fleet.id = "456";
      component.fleetsLoaded("123", [fleet]);
      expect(component.fleet).toBeUndefined();
    });

    it("should call filterPieces after updating fleet when fleetsLoaded is called", () => {
      const fleet = new LabEqCrewDto();
      fleet.id = "123";
      fleet.databaseId = "db-1";
      const piece = new LabEqTradeDto();
      piece.databaseId = "db-1";
      component.allPieces = [piece];
      component.fleetsLoaded("123", [fleet]);
      expect(component.pieces.length).toBe(1);
      expect(component.pieces[0]).toBe(piece);
    });
  });
});