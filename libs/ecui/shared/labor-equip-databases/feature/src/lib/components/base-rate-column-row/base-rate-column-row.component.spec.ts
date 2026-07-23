import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LabEqBaseRateColumnRowComponent } from './base-rate-column-row.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule, Store } from '@ngrx/store';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { BaseRateColumnRow } from '../../containers/labeqratetable/base-rate-column-row';
import { BaseRateColumn, LabEqDbsFacade } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';

describe(LabEqBaseRateColumnRowComponent.name, () => {
  let component: LabEqBaseRateColumnRowComponent;
  let fixture: ComponentFixture<LabEqBaseRateColumnRowComponent>;

  const LabEqDbFacadeStub = <any>{
    get getUpdatedRateTableSettings$() {
      return of();
    },
    get getUpdatedRateTable$() {
      return of();
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        UiCommonModule,
        StoreModule.forRoot({}),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        LabEqBaseRateColumnRowComponent,
      ],
      providers: [
        { provide: Store },
        { provide: LabEqDbsFacade, useFactory: () => LabEqDbFacadeStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(LabEqBaseRateColumnRowComponent);
    component = fixture.componentInstance;

    const baseRateColumnRow = new BaseRateColumnRow(new BaseRateColumn());
    baseRateColumnRow.name = 'new';
    component.baseRateColumnRow = baseRateColumnRow;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('setAllBaseRateColumnRows', () => {
    it('should not override allBaseRateColumnRows when setter receives null', () => {
      component.setAllBaseRateColumnRows = null;
      expect(component.allBaseRateColumnRows.length).toBe(0);
    });

    it('should update allBaseRateColumnRows when setter receives a valid array', () => {
      const data = [new BaseRateColumnRow(new BaseRateColumn()), new BaseRateColumnRow(new BaseRateColumn())];
      component.setAllBaseRateColumnRows = data;
      expect(component.allBaseRateColumnRows).toBe(data);
      expect(component.allBaseRateColumnRows.length).toBe(2);
    });

    it('should not override baseRateColumnRow when setter receives null', () => {
      const original = component.baseRateColumnRow;
      component.setBaseRateColumnRow = null;
      expect(component.baseRateColumnRow).toBe(original);
    });

    it('should update baseRateColumnRow when setter receives a valid row', () => {
      const newRow = new BaseRateColumnRow(new BaseRateColumn());
      newRow.name = 'updated';
      component.setBaseRateColumnRow = newRow;
      expect(component.baseRateColumnRow).toBe(newRow);
      expect(component.baseRateColumnRow.name).toBe('updated');
    });
  });

  describe('trashClicked', () => {
    it('should emit rowDeleted with the current row when trashClicked is called', () => {
      const emitSpy = jest.spyOn(component.rowDeleted, 'emit');
      component.trashClicked();
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith({ row: component.baseRateColumnRow });
    });
  });

  describe('changedName', () => {
    it('should trim the new name and not emit rowUpdated when name is unchanged', () => {
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.baseRateColumnRow.name = 'hello';
      component.baseRateColumnRow.nameLogic.value = 'hello';
      component.changedName();
      expect(component.baseRateColumnRow.name).toBe('hello');
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should trim leading/trailing whitespace and emit rowUpdated when name changes', () => {
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.baseRateColumnRow.name = 'hello';
      component.baseRateColumnRow.nameLogic.value = ' hello world ';
      component.changedName();
      expect(component.baseRateColumnRow.nameLogic.value).toBe('hello world');
      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ row: component.baseRateColumnRow, fieldName: 'name', oldValue: 'hello' })
      );
    });

    it('should emit rowUpdated with old value when name is updated', () => {
      const emitSpy = jest.spyOn(component.rowUpdated, 'emit');
      component.baseRateColumnRow.name = 'oldName';
      component.baseRateColumnRow.nameLogic.value = 'newName';
      component.changedName();
      expect(component.baseRateColumnRow.nameLogic.value).toBe('newName');
      expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({ fieldName: 'name', oldValue: 'oldName' }));
    });

    it('should set nameAlreadyExists2 error when another row has the same name', () => {
      const br = new BaseRateColumn();
      br.name = 'NAME';
      component.baseRateColumnRow.nameLogic.value = 'NAME';
      component.baseRateColumnRow.name = 'NAME';
      component.allBaseRateColumnRows.push(new BaseRateColumnRow(br));
      component.changedName();
      expect(component.baseRateColumnRow.nameLogic.errorCode).toBe('nameAlreadyExists2');
    });

    it('should not set nameAlreadyExists2 error when no duplicate name exists', () => {
      component.baseRateColumnRow.nameLogic.value = 'UniqueName';
      component.baseRateColumnRow.name = 'UniqueName';
      component.changedName();
      expect(component.baseRateColumnRow.nameLogic.errorCode).not.toBe('nameAlreadyExists2');
    });
  });

  describe('rowLabel', () => {
    it('should use index 0 and append row name when row is not in allBaseRateColumnRows', () => {
      component.rowlabelTemplate = 'Base Rate [[index]]';
      component.baseRateColumnRow.name = 'MyRate';
      const label = component.rowLabel(component.baseRateColumnRow);
      expect(label).toBe('Base Rate 0 - MyRate');
    });

    it('should use 1-based index and append row name when row is in allBaseRateColumnRows', () => {
      component.rowlabelTemplate = 'Base Rate [[index]]';
      const row = component.baseRateColumnRow;
      row.name = 'RateA';
      component.allBaseRateColumnRows = [row];
      const label = component.rowLabel(row);
      expect(label).toBe('Base Rate 1 - RateA');
    });

    it('should use correct 1-based index when row is at second position in allBaseRateColumnRows', () => {
      component.rowlabelTemplate = 'Base Rate [[index]]';
      const firstRow = new BaseRateColumnRow(new BaseRateColumn());
      const secondRow = component.baseRateColumnRow;
      secondRow.name = 'SecondRate';
      component.allBaseRateColumnRows = [firstRow, secondRow];
      const label = component.rowLabel(secondRow);
      expect(label).toBe('Base Rate 2 - SecondRate');
    });
  });

  describe('general', () => {
    it('should scroll to view', () => {
      // COVERAGE_ONLY
      // component.baseRateColumnRow.divSortGroupRow = undefined;
      // component.expandOrCollapseRow();
      // expect(component.baseRateColumnRow.isExpanded).toBeFalsy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
