import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqUserRateColumnRowComponent } from "./user-rate-column-row.component";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { StoreModule, Store } from "@ngrx/store";
import { UiCommonModule } from "libs/ecui/ui-common/src/lib/ui-common.module";
import { KeyboardEventKey } from "libs/ecui/ui-common/src/lib/components/common/keyboard";
import { UserRateColumnRow } from "../../containers/labeqratetable/labeqratetable.component";
import { UserRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { EventEmitter } from "@angular/core";

describe(LabEqUserRateColumnRowComponent.name, () => {
  let component: LabEqUserRateColumnRowComponent;
  let fixture: ComponentFixture<LabEqUserRateColumnRowComponent>;

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, UiCommonModule, StoreModule.forRoot({}), TranslocoTestingModule],
      declarations: [LabEqUserRateColumnRowComponent],
      providers: [
        { provide: Store },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqUserRateColumnRowComponent);
    component = fixture.componentInstance;

    const userRateColumnRow = new UserRateColumnRow(new UserRateColumn());
    userRateColumnRow.name = "new";
    component.userRateColumnRow = userRateColumnRow;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });


  it("get all data", () => {
    let allData = [];
    component.setAllUserRateColumnRows = null;
    allData = component.allUserRateColumnRows;
    expect(allData.length).toBe(0);

    allData.push(new UserRateColumnRow(new UserRateColumn()));
    component.allUserRateColumnRows = allData;
    expect(allData.length).toBe(1);

    const data = [];
    data.push(component.userRateColumnRow);
    component.allUserRateColumnRows = data;
    expect(component.allUserRateColumnRows.length).toBe(1);

    component.setUserRateColumnRow = null;
    component.setUserRateColumnRow = component.userRateColumnRow;

  });

  it("trashClicked", () => {
    //component.rowDeleted = new EventEmitter<{ row: UserRateColumnRow}>();
    //const emitSpy = spyOn(component, "rowDeleted");
    component.trashClicked();

    //expect(emitSpy).toHaveBeenCalled();
  });

  it("changedName", () => {
    component.rowUpdated = new EventEmitter<{ row: UserRateColumnRow, fieldName: string}>();
    component.userRateColumnRow.name = "hello";
    component.userRateColumnRow.nameLogic.value = "hello!";
    //const emitSpy = spyOn(component, "rowUpdated");
    component.changedName();
    expect(component.userRateColumnRow.name).toBe("hello!");

    component.userRateColumnRow.name = "hello";
    component.userRateColumnRow.nameLogic.value = " hello";
    component.changedName();
    expect(component.userRateColumnRow.name).toBe("hello");

    //expect(emitSpy).toHaveBeenCalled();
  });


  xit("should scroll to view", () => {
  });

  it("should Expand Row on Keypress", () => {
    component.onExpandOrCollapseRowKeypress({
      key: KeyboardEventKey.ArrowUp,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);
    expect(component.userRateColumnRow.isExpanded).toBeTruthy();

    component.onExpandOrCollapseRowKeypress({
      key: KeyboardEventKey.Space,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);

    expect(component.userRateColumnRow.isExpanded).toBeTruthy();

    component.expandOrCollapseRow();
    expect(component.userRateColumnRow.isExpanded).toBe(false);
  });


  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
