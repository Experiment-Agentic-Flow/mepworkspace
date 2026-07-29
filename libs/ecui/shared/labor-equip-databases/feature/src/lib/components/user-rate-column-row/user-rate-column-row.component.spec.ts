import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LabEqUserRateColumnRowComponent } from './user-rate-column-row.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { UiCommonModule, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { BaseRateColumnRow } from '../../containers/labeqratetable/base-rate-column-row';
import { UserRateColumnRow } from '../../containers/labeqratetable/user-rate-column-row';
import {
  LabEqDbsFacade,
  LabEqRateTableDto,
  LabEqUserRateColumnType,
  UserRateColumn,
} from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { BaseRateColumn } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { of } from 'rxjs';

describe('LabEqUserRateColumnRowComponent', () => {
  let component: LabEqUserRateColumnRowComponent;
  let fixture: ComponentFixture<LabEqUserRateColumnRowComponent>;

  const LabEqDbFacadeStub = <any>{
    get getUpdatedRateTable$() {
      return of();
    },
    get getUpdatedRateTableSettings$() {
      return of();
    },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        LabEqUserRateColumnRowComponent,
      ],
      providers: [
        { provide: Store },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LabEqUserRateColumnRowComponent);
    component = fixture.componentInstance;

    const userRateColumnRow = new UserRateColumnRow(new UserRateColumn());
    userRateColumnRow.name = 'new';
    component.userRateColumnRow = userRateColumnRow;
    let br = new BaseRateColumn();
    br.id = '123';
    br.name = 'Base rate column1';
    component.allBaseRateColumnRows = [new BaseRateColumnRow(br)];
    component.allUserRateColumnRows = [userRateColumnRow];
    component.allColumns = [...component.allBaseRateColumnRows, ...component.allUserRateColumnRows];
    component.customRateColumnValueType = [
      { id: LabEqUserRateColumnType.Amount, name: 'Amount' },
      { id: LabEqUserRateColumnType.Percent, name: 'Percent' },
    ];
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setAllUserRateColumnRows', () => {
    it('should update row collections when inputs are set', () => {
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
  });

  describe('changedName', () => {
    it('should trim and emit name changes when the value changes', () => {
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');

      // Name differs → emit is called
      component.userRateColumnRow.name = 'hello';
      component.userRateColumnRow.nameLogic.value = 'hello!';
      component.changedName();
      expect(component.userRateColumnRow.name).toBe('hello');
      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.userRateColumnRow, fieldName: 'name', oldValue: 'hello' })
      );

      // Leading whitespace, but after trim equals current name → no emit, value stays unchanged
      emitSpy.mockClear();
      component.userRateColumnRow.name = 'hello';
      component.userRateColumnRow.nameLogic.value = ' hello';
      component.changedName();
      expect(component.userRateColumnRow.name).toBe('hello');
      expect(component.userRateColumnRow.nameLogic.value).toBe(' hello');
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should flag duplicate names when another row already uses the same value', () => {
      let ur = new UserRateColumn();
      ur.id = 'other-row-id';
      ur.name = 'NAME';
      component.userRateColumnRow.userRateColumn.id = 'current-row-id';
      component.userRateColumnRow.nameLogic.value = 'NAME';
      component.userRateColumnRow.name = 'NAME';
      component.allUserRateColumnRows.push(new UserRateColumnRow(ur));
      component.changedName();
      expect(component.userRateColumnRow.nameLogic.errorCode).toBe('nameAlreadyExists2');
    });

    it('should not flag a stale row instance with the same user rate column id as a duplicate', () => {
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = 'column-id';
      userRateColumn.name = 'Name';
      component.userRateColumnRow = new UserRateColumnRow(userRateColumn);
      component.userRateColumnRow.nameLogic.value = 'Name';

      const refreshedUserRateColumn = new UserRateColumn();
      refreshedUserRateColumn.id = 'column-id';
      refreshedUserRateColumn.name = 'Name';
      component.allUserRateColumnRows = [new UserRateColumnRow(refreshedUserRateColumn)];

      component.changedName();

      expect(component.userRateColumnRow.nameLogic.errorCode).toBe('');
    });

    it('should emit the parent-owned row after its collection is refreshed', () => {
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      const parentOwnedRow = component.userRateColumnRow;
      parentOwnedRow.userRateColumn.id = 'parent-owned-id';
      parentOwnedRow.userRateColumn.sumTo = [];
      const refreshedUserRateColumn = new UserRateColumn();
      refreshedUserRateColumn.id = parentOwnedRow.userRateColumn.id;
      refreshedUserRateColumn.name = parentOwnedRow.name;
      refreshedUserRateColumn.sumTo = [];
      const updatedRateTable = new LabEqRateTableDto();
      updatedRateTable.userRateColumns = [refreshedUserRateColumn];
      updatedRateTable.baseRateColumns = [];
      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTableSettings$', 'get').mockReturnValue(of(updatedRateTable));

      component.ngOnInit();
      parentOwnedRow.nameLogic.value = 'renamed';

      component.changedName();

      expect(component.userRateColumnRow).toBe(parentOwnedRow);
      expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({ row: parentOwnedRow }));
    });
  });

  describe('onExpandOrCollapseRowKeypress', () => {
    it('should not call stopPropagation or preventDefault when a non-space key is pressed', () => {
      const stopPropSpy = jest.fn();
      const preventDefaultSpy = jest.fn();

      component.onExpandOrCollapseRowKeypress({
        key: KeyboardEventKey.ArrowUp,
        stopPropagation: stopPropSpy,
        preventDefault: preventDefaultSpy,
      } as unknown as KeyboardEvent);
      expect(component.userRateColumnRow.isExpanded).toBeFalsy();
      expect(stopPropSpy).not.toHaveBeenCalled();
      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should call stopPropagation and preventDefault when Space key is pressed', () => {
      const stopPropSpy = jest.fn();
      const preventDefaultSpy = jest.fn();

      component.onExpandOrCollapseRowKeypress({
        key: KeyboardEventKey.Space,
        stopPropagation: stopPropSpy,
        preventDefault: preventDefaultSpy,
      } as unknown as KeyboardEvent);
      expect(stopPropSpy).toHaveBeenCalledTimes(1);
      expect(preventDefaultSpy).toHaveBeenCalledTimes(1);
      expect(component.userRateColumnRow.isExpanded).toBeFalsy();
    });

    it('should toggle isExpanded when expandOrCollapseRow is called', () => {
      expect(component.userRateColumnRow.isExpanded).toBeFalsy();
      component.expandOrCollapseRow();
      expect(component.userRateColumnRow.isExpanded).toBe(true);
      component.expandOrCollapseRow();
      expect(component.userRateColumnRow.isExpanded).toBe(false);
    });
  });

  describe('typeChanged', () => {
    it('should update the selected type and emit when the type changes', () => {
      component.selectedType = undefined;
      component.typeChanged(undefined);
      expect(component.selectedType).toBe(undefined);

      const updateSpy = jest.spyOn(component.rowUpdated, 'emit');
      let urc = new UserRateColumnRow(new UserRateColumn());
      urc.id = '1';
      urc.name = 'urc1';
      urc.userRateColumn = new UserRateColumn();
      component.userRateColumnRow = urc;
      component.typeChanged(LabEqUserRateColumnType.Percent);
      expect(component.selectedType).toEqual(component.customRateColumnValueType[1]);
      expect(component.userRateColumnRow.userRateColumn.valueType).toBe(LabEqUserRateColumnType.Percent);
      expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ row: urc, fieldName: 'valueType' }));

      // Changing to Amount clears applyTo and selectedRateColumn
      component.typeChanged(LabEqUserRateColumnType.Amount);
      expect(component.selectedType).toEqual(component.customRateColumnValueType[0]);
      expect(component.userRateColumnRow.userRateColumn.valueType).toBe(LabEqUserRateColumnType.Amount);
      expect(component.userRateColumnRow.userRateColumn.applyTo).toBe('');
      expect(component.selectedRateColumn).toBeUndefined();
    });
  });

  describe('rate table updates from facade', () => {
    it('should call the facade and update row data when table settings change', () => {
      let labEqRateTableDto = new LabEqRateTableDto();
      labEqRateTableDto.id = '1';
      labEqRateTableDto.name = 'Test 1';

      const userRateColumn = new UserRateColumn();
      userRateColumn.id = '11';
      userRateColumn.name = 'UR1';
      userRateColumn.valueType = LabEqUserRateColumnType.Amount;
      userRateColumn.sumTo = [];
      userRateColumn.applyTo = '';
      labEqRateTableDto.userRateColumns = [userRateColumn];
      labEqRateTableDto.baseRateColumns = [];

      let labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      const getUpdatedRateTableSpy = jest
        .spyOn(labEqDbsFacade, 'getUpdatedRateTable$', 'get')
        .mockReturnValue(of(labEqRateTableDto));
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTableSettings$', 'get').mockReturnValue(of(labEqRateTableDto));

      component.ngOnInit();
      expect(getUpdatedRateTableSpy).toHaveBeenCalled();
      expect(component.allUserRateColumnRows.length).toBe(1);
      expect(component.allUserRateColumnRows[0].userRateColumn.id).toBe('11');
      expect(component.allUserRateColumnRows[0].userRateColumn.name).toBe('UR1');
      expect(component.allColumns.length).toBe(1);

      component.setAllUserRateColumnRows = [new UserRateColumnRow(userRateColumn)];
      expect(component.allUserRateColumnRows.length).toBe(1);
      expect(component.allColumns.length).toBe(1);
    });

    it('should preserve isExpanded state when rate table settings update', () => {
      // Arrange
      const userRateColumn = new UserRateColumn();
      userRateColumn.id = '22';
      userRateColumn.name = 'ExpandedCol';
      userRateColumn.valueType = LabEqUserRateColumnType.Amount;
      userRateColumn.sumTo = [];
      userRateColumn.applyTo = '';

      const existingRow = new UserRateColumnRow(userRateColumn);
      existingRow.isExpanded = true;
      component.userRateColumnRow = existingRow;

      const labEqRateTableDto = new LabEqRateTableDto();
      labEqRateTableDto.id = '1';
      labEqRateTableDto.name = 'Test';
      labEqRateTableDto.userRateColumns = [userRateColumn];
      labEqRateTableDto.baseRateColumns = [];

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTable$', 'get').mockReturnValue(of(labEqRateTableDto));
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTableSettings$', 'get').mockReturnValue(of(labEqRateTableDto));

      // Act
      component.ngOnInit();

      // Assert
      expect(component.userRateColumnRow.isExpanded).toBe(true);
    });
  });

  describe('applyToRateColumnChanged', () => {
    it('should update the selected rate column is undefined', () => {
      component.allColumns = [...component.allBaseRateColumnRows, ...component.allUserRateColumnRows];

      component.selectedRateColumn = undefined;
      component.applyToRateColumnChanged(undefined);
      expect(component.selectedRateColumn).toBe(undefined);
    });

    it('should update the selected rate column and emit when the value changes', () => {
      component.allColumns = [...component.allBaseRateColumnRows, ...component.allUserRateColumnRows];

      const updateSpy = jest.spyOn(component.rowUpdated, 'emit');

      const userRateColumnRow = new UserRateColumnRow(new UserRateColumn());
      userRateColumnRow.name = 'new';
      component.userRateColumnRow = userRateColumnRow;
      let br = new BaseRateColumn();
      br.id = '123';
      br.name = 'Base rate column1';
      component.allBaseRateColumnRows = [new BaseRateColumnRow(br)];
      component.allUserRateColumnRows = [userRateColumnRow];
      component.allColumns = [...component.allBaseRateColumnRows, ...component.allUserRateColumnRows];
      fixture.detectChanges();

      component.applyToRateColumnChanged(component.allBaseRateColumnRows[0].id);
      expect(component.selectedRateColumn).toEqual(component.allBaseRateColumnRows[0].baseRateColumn.name);
      expect(component.userRateColumnRow.userRateColumn.applyTo).toEqual(component.allBaseRateColumnRows[0].id);
      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.userRateColumnRow, fieldName: 'applyTo' })
      );
    });
  });

  describe('updateSumToColumnName', () => {
    it('should track selected base rate columns and emit sum changes', () => {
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
      br.name = ' test name';
      component.allBaseRateColumns = [br];
      let urColumn = new UserRateColumnRow(ur);
      component.allBaseRateColumns.push(urColumn);

      component.setUserRateColumnRow = userRateColumn;
      expect(component.userRateColumnRow).toEqual(userRateColumn);
      expect(component.allBaseRateAndCustomRateColumns).not.toContain(userRateColumn);

      component.updateSumToColumnName(userRateColumn.userRateColumn.sumTo);
      expect(component.checkedBaseRateColumnIds.length).toBe(1);

      let baserateColumn = new BaseRateColumn();
      baserateColumn.id = 'test id1';
      baserateColumn.name = 'test name1';
      component.allBaseRateColumns.push(baserateColumn);
      const updateSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.allBaseRateColumnChanged({ newValue: [br.id], allSelected: false });
      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.userRateColumnRow, fieldName: 'sumTo' })
      );
      expect(component.userRateColumnRow.userRateColumn.sumTo).toEqual([br.id]);
      expect(component.userRateColumnRow.userRateColumn.applyToEntireColumn).toBe(false);

      component.allBaseRateColumnChanged({ newValue: [br.id, baserateColumn.id], allSelected: true });
      expect(updateSpy).toHaveBeenCalledTimes(2);
      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.userRateColumnRow, fieldName: 'sumTo' })
      );
      expect(component.userRateColumnRow.userRateColumn.applyToEntireColumn).toBe(true);
    });
  });

  describe('sumToItemsSource', () => {
    it('should prepend includeSelectAllOption when setAllBateRateColumnRows is called with non-empty columns', () => {
      // Arrange
      const br1 = new BaseRateColumn();
      br1.id = 'br1';
      br1.name = 'Base Rate 1';
      const br2 = new BaseRateColumn();
      br2.id = 'br2';
      br2.name = 'Base Rate 2';

      // Act
      component.setAllBateRateColumnRows = [new BaseRateColumnRow(br1), new BaseRateColumnRow(br2)];

      // Assert
      expect(component.sumToItemsSource.length).toBe(3);
      expect(component.sumToItemsSource[0]).toBe(component.includeSelectAllOption);
      expect(component.sumToItemsSource[1]).toBe(br1);
      expect(component.sumToItemsSource[2]).toBe(br2);
    });

    it('should set sumToItemsSource to empty when setAllBateRateColumnRows is called with an empty array', () => {
      // Arrange — pre-populate so we can verify it is cleared
      const br = new BaseRateColumn();
      br.id = 'br1';
      br.name = 'Base Rate 1';
      component.setAllBateRateColumnRows = [new BaseRateColumnRow(br)];
      expect(component.sumToItemsSource.length).toBeGreaterThan(0);

      // Act
      component.setAllBateRateColumnRows = [] as BaseRateColumnRow[];

      // Assert
      expect(component.sumToItemsSource.length).toBe(0);
    });

    it('should rebuild sumToItemsSource with includeSelectAllOption when getUpdatedRateTableSettings$ emits new base rate columns', () => {
      // Arrange — simulates the typeChanged → state update path that caused the original bug:
      // cloneDeep produces a new allBaseRateColumns reference without selectAllItem
      const br = new BaseRateColumn();
      br.id = 'br1';
      br.name = 'Base Rate 1';

      const dto = new LabEqRateTableDto();
      dto.userRateColumns = [];
      dto.baseRateColumns = [br];

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTable$', 'get').mockReturnValue(of());
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTableSettings$', 'get').mockReturnValue(of(dto));

      // Act
      component.ngOnInit();

      // Assert
      expect(component.sumToItemsSource.length).toBe(2);
      expect(component.sumToItemsSource[0]).toBe(component.includeSelectAllOption);
      expect(component.sumToItemsSource[1]).toMatchObject({ id: 'br1', name: 'Base Rate 1' });
    });

    it('should set sumToItemsSource to empty when getUpdatedRateTableSettings$ emits with no base rate columns', () => {
      // Arrange
      const dto = new LabEqRateTableDto();
      dto.userRateColumns = [];
      dto.baseRateColumns = [];

      const labEqDbsFacade = TestBed.inject(LabEqDbsFacade);
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTable$', 'get').mockReturnValue(of());
      jest.spyOn(labEqDbsFacade, 'getUpdatedRateTableSettings$', 'get').mockReturnValue(of(dto));

      // Act
      component.ngOnInit();

      // Assert
      expect(component.sumToItemsSource.length).toBe(0);
    });
  });

  describe('columnPercentChanged', () => {
    it('should emit rowUpdated with fieldName "value" when the parsed value changes', () => {
      // Arrange
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.userRateColumnRow.userRateColumn.value = 10;
      component.userRateColumnRow.columnPercentLogic.value = '20';

      // Act
      component.columnPercentChanged();

      // Assert
      expect(component.userRateColumnRow.userRateColumn.value).toBe(20);
      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.userRateColumnRow, fieldName: 'value' })
      );
    });

    it('should not emit rowUpdated when parsed value equals current value', () => {
      // Arrange
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.userRateColumnRow.userRateColumn.value = 10;
      component.userRateColumnRow.columnPercentLogic.value = '10';

      // Act
      component.columnPercentChanged();

      // Assert
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should keep the current value and show a validation error for non-numeric input', () => {
      // Arrange
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.userRateColumnRow.userRateColumn.value = 5;
      component.userRateColumnRow.columnPercentLogic.value = 'abc';

      // Act
      component.columnPercentChanged();

      // Assert
      expect(component.userRateColumnRow.userRateColumn.value).toBe(5);
      expect(component.userRateColumnRow.columnPercentLogic.errorCode).toBe('fieldMustBeNumeric');
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('typeChanged to Amount', () => {
    it('should clear columnPercentLogic.value and set userRateColumn.value to 0 when type changes to Amount', () => {
      // Arrange
      const urc = new UserRateColumnRow(new UserRateColumn());
      urc.userRateColumn.valueType = LabEqUserRateColumnType.Percent;
      urc.userRateColumn.value = 25;
      urc.columnPercentLogic.value = '25';
      component.userRateColumnRow = urc;

      // Act
      component.typeChanged(LabEqUserRateColumnType.Amount);

      // Assert
      expect(component.userRateColumnRow.userRateColumn.value).toBe(0);
      expect(component.userRateColumnRow.columnPercentLogic.value).toBe('');
    });
  });

  describe('setUserRateColumnRow', () => {
    it('should populate columnPercentLogic.value from userRateColumn.value when value is non-zero', () => {
      // Arrange
      const urc = new UserRateColumn();
      urc.value = 15;
      const row = new UserRateColumnRow(urc);

      // Act
      component.setUserRateColumnRow = row;

      // Assert
      expect(component.userRateColumnRow.columnPercentLogic.value).toBe('15');
    });

    it('should set columnPercentLogic.value to empty string when userRateColumn.value is zero', () => {
      // Arrange
      const urc = new UserRateColumn();
      urc.value = 0;
      const row = new UserRateColumnRow(urc);

      // Act
      component.setUserRateColumnRow = row;

      // Assert
      expect(component.userRateColumnRow.columnPercentLogic.value).toBe('');
    });
  });
});
