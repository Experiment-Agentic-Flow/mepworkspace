import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { SortingColumnHeaderComponent } from './sorting-column-header.component';

import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { UiCommonModule } from '../../ui-common.module';
import { SortingColumnHeadersLogic } from './sorting-column-headers-logic';

describe('SortingColumnHeaderComponent', () => {
  let component: SortingColumnHeaderComponent<object>;
  let fixture: ComponentFixture<SortingColumnHeaderComponent<object>>;
  const rows: object[] = [{ name: 'dog', qty: 3 }, { name: 'cat', qty: 2 }, { name: 'rabbit', qty: 0 }];

  beforeEach(async() => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        SortingColumnHeaderComponent,
        RouterTestingModule,
        HttpClientTestingModule,
        FormsModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
    fixture = TestBed.createComponent<SortingColumnHeaderComponent<object>>(SortingColumnHeaderComponent);
    component = fixture.componentInstance;
    component.columnHeadersLogic = new SortingColumnHeadersLogic<object>();
    component.fieldName = 'name';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });

    it('should default align to left when not explicitly set', () => {
      expect(component.align).toBe('left');
    });
  });

  describe('onClick', () => {
    it('should not apply sort when notSortable is true', () => {
      component.fieldName = 'name';
      component.dataType = DataType.String;
      component.columnHeadersLogic = new SortingColumnHeadersLogic<object>();
      component.notSortable = true;
      component.onClick(new MouseEvent('click'));
      expect(component.columnHeadersLogic.sortInfos.length).toBe(0);
      expect(component.showSortArrow).toBe(false);
    });

    it('should show sort arrow when notSortable is false and rows are set', () => {
      component.fieldName = 'name';
      component.dataType = DataType.String;
      component.columnHeadersLogic = new SortingColumnHeadersLogic<object>();
      component.notSortable = false;
      component.columnHeadersLogic.rows = rows;
      component.onClick(new MouseEvent('click'));
      expect(component.showSortArrow).toBeTruthy();
      expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
      expect(component.columnHeadersLogic.sortInfos[0].fieldName).toBe('name');
    });

    it('should emit onSortBy with fieldName when clicked and onSortBy is defined', () => {
      component.fieldName = 'name';
      component.onSortBy = new EventEmitter();
      const spy = jest.spyOn(component.onSortBy, 'emit');
      component.onClick(new MouseEvent('click'));
      expect(spy).toHaveBeenCalledWith('name');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not throw when onSortBy is undefined', () => {
      component.onSortBy = undefined;
      expect(() => component.applySort()).not.toThrow();
    });
  });

  describe('onFocus and onFocusOut', () => {
    it('should emit onFocusEvent with id when onFocusEvent is defined', () => {
      component.id = '1';
      component.onFocusEvent = new EventEmitter();
      const spy = jest.spyOn(component.onFocusEvent, 'emit');
      component.onFocus();
      expect(spy).toHaveBeenCalledWith('1');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not throw when onFocusEvent is undefined', () => {
      component.onFocusEvent = undefined;
      expect(() => component.onFocus()).not.toThrow();
    });

    it('should emit onFocusOutEvent with id when onFocusOutEvent is defined', () => {
      component.id = '1';
      component.onFocusOutEvent = new EventEmitter();
      const spy = jest.spyOn(component.onFocusOutEvent, 'emit');
      component.onFocusOut();
      expect(spy).toHaveBeenCalledWith('1');
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not throw when onFocusOutEvent is undefined', () => {
      component.onFocusOutEvent = undefined;
      expect(() => component.onFocusOut()).not.toThrow();
    });
  });

  describe('getBackgroundColor', () => {
    it('should return white when backgroundColor is undefined', () => {
      component.backgroundColor = undefined;
      expect(component.getBackgroundColor).toBe('white');
    });

    it('should return the configured color when backgroundColor is set', () => {
      component.backgroundColor = 'black';
      expect(component.getBackgroundColor).toBe('black');
    });
  });

  describe('sortLevel', () => {
    it('should return 0 when field is the primary sort', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String);
      expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
      expect(component.sortLevel).toBe(0);
      expect(component.sortingDescending).toBe(false);
    });

    it('should set descending to true when primary sort is toggled with explicit value', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String);
      component.columnHeadersLogic.addSort('name', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeTruthy();
      expect(component.sortingDescending).toBe(true);
    });

    it('should return 1 when field is promoted to secondary sort by a new primary sort', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String);
      component.columnHeadersLogic.addSort('type', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos.length).toBe(2);
      expect(component.sortLevel).toBe(1);
      expect(component.columnHeadersLogic.sortInfos[0].fieldName).toBe('type');
    });

    it('should preserve descending flag when a new field becomes primary sort', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String, true);
      component.columnHeadersLogic.addSort('test', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeTruthy();
      expect(component.columnHeadersLogic.sortInfos[0].fieldName).toBe('test');
      expect(component.sortLevel).toBe(1);
    });

    it('should promote secondary sort to primary when it is added again', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String, true);
      component.columnHeadersLogic.addSort('type', DataType.String, true);
      component.columnHeadersLogic.addSort('type', DataType.String);
      expect(component.columnHeadersLogic.sortInfos[0].fieldName).toBe('type');
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeFalsy();
      expect(component.sortLevel).toBe(1);
    });
  });

  describe('SortingColumnHeadersLogic', () => {
    describe('addSort', () => {
      it('should accumulate sort infos when different fields are sorted', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
        component.columnHeadersLogic.addSort('qty', DataType.String);
        expect(component.columnHeadersLogic.sortInfos.length).toBe(2);
        expect(component.columnHeadersLogic.sortInfos[0].fieldName).toBe('qty');
        expect(component.columnHeadersLogic.sortInfos[1].fieldName).toBe('name');
      });

      it('should return false for sortingDescending when no sort is applied', () => {
        expect(component.sortingDescending).toBe(false);
      });

      it('should not show sort arrow when rows have not been set', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.showSortArrow).toBe(false);
        expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(false);
      });
    });

    describe('rows', () => {
      it('should set rowsHaveBeenSet to true when rows are assigned', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(false);
        component.columnHeadersLogic.rows = rows;
        expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(true);
        expect(component.columnHeadersLogic.rows).toEqual(rows);
      });
    });

    describe('sortRows', () => {
      it('should sort rows using the custom comparer when one is provided', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.rows).toEqual([]);

        const comparerSpy = jest.fn().mockReturnValue(1);
        component.columnHeadersLogic.comparer = comparerSpy;
        component.columnHeadersLogic.rows = [...rows];
        component.columnHeadersLogic.sortRows();
        expect(comparerSpy).toHaveBeenCalled();
        expect(component.columnHeadersLogic.rows).toHaveLength(rows.length);
        expect(component.columnHeadersLogic.rows).toEqual(expect.arrayContaining(rows));
      });

      it('should sort rows without error when comparer returns 0 for all pairs', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        const comparerSpy = jest.fn().mockReturnValue(0);
        component.columnHeadersLogic.comparer = comparerSpy;
        component.columnHeadersLogic.rows = [...rows];
        component.columnHeadersLogic.sortRows();
        expect(comparerSpy).toHaveBeenCalled();
        expect(component.columnHeadersLogic.rows).toHaveLength(rows.length);
        expect(component.columnHeadersLogic.rows).toEqual(expect.arrayContaining(rows));
      });
    });
  });

  // commented legacy tests remain unchanged

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
