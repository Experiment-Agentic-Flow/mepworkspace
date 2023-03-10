import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing";
import { RouterTestingModule } from "@angular/router/testing";
import { LabEqUserRateColumnRowComponent } from "./user-rate-column-row.component";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { StoreModule, Store } from "@ngrx/store";
import { UiCommonModule, KeyboardEventKey } from "@hcworkspace/ecui/ui-common";
import { BaseRateColumnRow, UserRateColumnRow } from "../../containers/labeqratetable/labeqratetable.component";
import { LabEqUserRateColumnType, UserRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { EventEmitter } from "@angular/core";
import { BaseRateColumn } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";

describe(LabEqUserRateColumnRowComponent.name, () => {
  let component: LabEqUserRateColumnRowComponent;
  let fixture: ComponentFixture<LabEqUserRateColumnRowComponent>;

  beforeEach(async() => {

    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, UiCommonModule, StoreModule.forRoot({}), TranslocoTestingModule],
      declarations: [LabEqUserRateColumnRowComponent],
      providers: [
        { provide: Store },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabEqUserRateColumnRowComponent);
    component = fixture.componentInstance;

    const userRateColumnRow = new UserRateColumnRow(new UserRateColumn());
    userRateColumnRow.name = "new";
    component.userRateColumnRow = userRateColumnRow;
    let br = new BaseRateColumn();
    br.id = '123';
    br.name = 'Base rate column1'
    component.allBaseRateColumnRows = [new BaseRateColumnRow(br)];
    component.allUserRateColumnRows = [userRateColumnRow];
    component.allColumns = [...component.allBaseRateColumnRows, ...component.allUserRateColumnRows];
    component.customRateColumnValueType = [{ id: LabEqUserRateColumnType.Amount, name: 'Amount' }, { id: LabEqUserRateColumnType.Percent, name: 'Percent' }];
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });


  it("get all data", () => {
    let allData = [];
    component.setAllUserRateColumnRows = null;
    allData = component.allUserRateColumnRows;
    expect(allData.length).toBe(1);

    allData.push(new UserRateColumnRow(new UserRateColumn()));
    component.allUserRateColumnRows = allData;
    expect(allData.length).toBe(2);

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
    expect(component.userRateColumnRow.isExpanded).toBeFalsy();

    component.onExpandOrCollapseRowKeypress({
      key: KeyboardEventKey.Space,
      stopPropagation: () => {},
      preventDefault: () => {}
    } as KeyboardEvent);

    expect(component.userRateColumnRow.isExpanded).toBeFalsy();

    component.expandOrCollapseRow();
    expect(component.userRateColumnRow.isExpanded).toBe(true);
  });

  it('should check typeChanged', () => {
    component.selectedType = undefined;
    component.typeChanged(undefined);
    expect(component.selectedType).toBe(undefined);

    const updateSpy = spyOn(component.rowUpdated, 'emit');
    component.userRateColumnRow = new UserRateColumnRow(new UserRateColumn());
    component.typeChanged(LabEqUserRateColumnType.Percent);
    expect(component.selectedType).toEqual(component.customRateColumnValueType[1]);
    expect(updateSpy).toHaveBeenCalled();
  });

  it('should check typeChanged', () => {
    component.selectedRateColumn = undefined;
    component.applyToRateColumnChanged(undefined);
    expect(component.selectedRateColumn).toBe(undefined);

    const updateSpy = spyOn(component.rowUpdated, 'emit');

    component.applyToRateColumnChanged(component.allBaseRateColumnRows[0].id);
    expect(component.selectedRateColumn).toEqual(component.allBaseRateColumnRows[0].baseRateColumn.name);
    expect(updateSpy).toHaveBeenCalled();
  });

  it('should work updateSumToColumnName()', () => {
    let ur = new UserRateColumn();
    ur.id = '123';
    ur.name = 'name';
    ur.sumTo = ['test id'];
    ur.applyTo = 'ur1';
    ur.valueType = 'Percent';
    let userRateColumn = new UserRateColumnRow(ur);
    component.checkedBaseRateColumnIds = [];
    component.allColumns = [new UserRateColumnRow(ur)];
    let br = new BaseRateColumn();
    br.id = 'test id';
    br.name= ' test name';
    component.allBaseRateColumns = [br];
    let urColumn = new UserRateColumnRow(ur);
    component.allBaseRateColumns.push(urColumn);

    component.setUserRateColumnRow = userRateColumn ;
    expect(component.userRateColumnRow).toEqual(userRateColumn);
    expect(component.allBaseRateAndCustomRateColumns).not.toContain(userRateColumn);
    
    component.updateSumToColumnName(userRateColumn.userRateColumn.sumTo);
    expect(component.checkedBaseRateColumnIds.length).toBe(1);

    let baserateColumn = new BaseRateColumn();
    baserateColumn.id = 'test id1';
    baserateColumn.name = 'test name1'
    component.allBaseRateColumns.push(baserateColumn);
    const updateSpy = spyOn(component.rowUpdated, 'emit');
    component.allBaseRateColumnChanged({newValue: [br.id], allSelected: false});
    expect(updateSpy).toHaveBeenCalled();

    component.allBaseRateColumnChanged({newValue: [br.id, baserateColumn.id], allSelected: true});
    expect(updateSpy).toHaveBeenCalled();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
