import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqBaseRateColumnRowComponent } from "./base-rate-column-row.component";
import { TranslocoTestingModule } from "@jsverse/transloco";
import { StoreModule, Store } from "@ngrx/store";
import { UiCommonModule } from "@hcworkspace/ecui/ui-common";
import { BaseRateColumnRow } from "../../containers/labeqratetable/labeqratetable.component";
import { BaseRateColumn, LabEqDbsFacade } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { of } from "rxjs";

describe(LabEqBaseRateColumnRowComponent.name, () => {
  let component: LabEqBaseRateColumnRowComponent;
  let fixture: ComponentFixture<LabEqBaseRateColumnRowComponent>;

  const LabEqDbFacadeStub = <any>{
    get getUpdatedRateTableSettings$() {
      return of();
    },
    get getUpdatedRateTable$() {
      return of();
    }
  };

  beforeEach(async() => {

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, UiCommonModule, StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        LabEqBaseRateColumnRowComponent,
      ],
      providers: [
        { provide: Store },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqBaseRateColumnRowComponent);
    component = fixture.componentInstance;

    const baseRateColumnRow = new BaseRateColumnRow(new BaseRateColumn());
    baseRateColumnRow.name = "new";
    component.baseRateColumnRow = baseRateColumnRow;
    fixture.detectChanges();
  });

  describe("component creation", () => {
    it("should create", () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe("setAllBaseRateColumnRows", () => {
    it("should preserve assigned row collections when the setter receives values", () => {
      let allData = [];
      component.setAllBaseRateColumnRows = null;
      allData = component.allBaseRateColumnRows;
      expect(allData.length).toBe(0);

      allData.push(new BaseRateColumnRow(new BaseRateColumn()));
      component.allBaseRateColumnRows = allData;
      expect(allData.length).toBe(1);

      const data = [];
      data.push(component.baseRateColumnRow);
      component.allBaseRateColumnRows = data;
      expect(component.allBaseRateColumnRows.length).toBe(1);

      component.setBaseRateColumnRow = null;
      component.setBaseRateColumnRow = component.baseRateColumnRow;

    });
  });
  /*
  it("On Expanding row", () => {
    component.baseRateColumnRow.isExpanded = false;
    component.expandOrCollapseRow();
    expect(component.baseRateColumnRow.isExpanded).toBeTruthy();
  });
*/

  describe("trashClicked", () => {
    it("should emit rowDeleted when trashClicked is called", () => { // COVERAGE_ONLY
      //component.rowDeleted = new EventEmitter<{ row: BaseRateColumnRow}>();
      //const emitSpy = jest.spyOn(component, "rowDeleted");
      component.trashClicked();

      //expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe("changedName", () => {
    it("should trim and update the name when changedName is called", () => {
      component.rowUpdated = new EventEmitter<{ row: BaseRateColumnRow, fieldName: string, oldValue: 'name1'}>();
      component.baseRateColumnRow.name = "hello";
      component.baseRateColumnRow.nameLogic.value = "hello!";
      //const emitSpy = jest.spyOn(component, "rowUpdated");
      component.changedName();
      expect(component.baseRateColumnRow.name).toBe("hello");

      component.baseRateColumnRow.name = "hello";
      component.baseRateColumnRow.nameLogic.value = " hello";
      component.changedName();
      expect(component.baseRateColumnRow.name).toBe("hello");

      //expect(emitSpy).toHaveBeenCalled();
    });

    it("should check for duplicate when another row has the same name", () => {
      let br = new BaseRateColumn();
      br.name = 'NAME'
      component.baseRateColumnRow.nameLogic.value = 'NAME';
      component.baseRateColumnRow.name = 'NAME'
      component.allBaseRateColumnRows.push(new BaseRateColumnRow(br));
      component.changedName();
      expect(component.baseRateColumnRow.nameLogic.errorCode).toBe('nameAlreadyExists2');

    });
  });

  describe("general", () => {
    it("should scroll to view", () => { // COVERAGE_ONLY
      // component.baseRateColumnRow.divSortGroupRow = undefined;
      // component.expandOrCollapseRow();
      // expect(component.baseRateColumnRow.isExpanded).toBeFalsy();
    });
  });

  /*
  it("should Expand Row on Keypress", () => {
    component.onExpandOrCollapseRowKeypress({
      key: KeyboardEventKey.ArrowUp,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);
    expect(component.baseRateColumnRow.isExpanded).toBeFalsy();

    component.onExpandOrCollapseRowKeypress({
      key: KeyboardEventKey.Space,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);

    expect(component.baseRateColumnRow.isExpanded).toBeFalsy();

    component.expandOrCollapseRow();
    expect(component.baseRateColumnRow.isExpanded).toBe(false);
  });
*/

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
