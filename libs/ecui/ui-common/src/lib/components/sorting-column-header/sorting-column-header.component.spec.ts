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
import { SortingColumnHeadersLogic } from './sorting-column-header.component';

describe('SortingColumnHeaderComponent', () => {
  let component: SortingColumnHeaderComponent<object>;
  let fixture: ComponentFixture<SortingColumnHeaderComponent<object>>;
  const rows: object[] = [{ name: 'dog', qty: 3 }, { name: 'cat', qty: 2 }, { name: 'rabbit', qty: 0 }];

  beforeEach(async() => {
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
  });

  beforeEach(() => {
    const type = typeof new SortingColumnHeaderComponent<object>();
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
  });

  describe('onClick', () => {
    it('on click apply sort', () => {
      component.fieldName = 'name';
      component.dataType = DataType.String;
      component.columnHeadersLogic = new SortingColumnHeadersLogic<object>();
      component.onSortBy = undefined;
      component.applySort();

      component.notSortable = true;
      component.onClick(new MouseEvent("click"));

      component.notSortable = false;
      component.columnHeadersLogic.rows = rows;
      expect(component.showSortArrow).toBeTruthy();

      component.onSortBy = new EventEmitter();
      const spy = jest.spyOn(component.onSortBy, 'emit');
      component.onClick(new MouseEvent("click"));
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onFocus', () => {
    it('on focus and focus out', () => {
      component.onFocusEvent = undefined;
      component.onFocus();

      component.id = '1';
      component.onFocusEvent = new EventEmitter();
      const spy = jest.spyOn(component.onFocusEvent, 'emit');
      component.onFocus();
      expect(spy).toHaveBeenCalled();

      component.onFocusOutEvent = undefined;
      component.onFocus();
      component.onFocusOut();

      component.onFocusOutEvent = new EventEmitter();
      const spy1 = jest.spyOn(component.onFocusOutEvent, 'emit');
      component.onFocusOut();
      expect(spy1).toHaveBeenCalled();
    });
  });

  describe('getBackgroundColor', () => {
    it('should get getBackgroundColor', () => {
      component.backgroundColor = undefined;
      expect(component.getBackgroundColor).toBe('white');

      component.backgroundColor = 'black';
      expect(component.getBackgroundColor).toBe('black');
    });
  });

  describe('sortLevel', () => {
    it('should get sort level', () => {
      component.fieldName = 'name';
      component.columnHeadersLogic.addSort('name', DataType.String);
      expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
      expect(component.sortLevel).toBe(0);

      component.columnHeadersLogic.addSort('name', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeTruthy();

      component.columnHeadersLogic.addSort('type', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos.length).toBe(2);
      expect(component.sortLevel).toBe(1);

      component.columnHeadersLogic.addSort('test', DataType.String, true);
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeTruthy();

      component.columnHeadersLogic.addSort('type', DataType.String);
      expect(component.columnHeadersLogic.sortInfos[0].descending).toBeTruthy();

    });
  });

  describe('SortingColumnHeadersLogic', () => {
    describe('addSort', () => {
      it('should accept new sorts', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
        component.columnHeadersLogic.addSort('qty', DataType.String);
        expect(component.columnHeadersLogic.sortInfos.length).toBe(2);

        const desc = component.sortingDescending;
        expect(desc).toBe(false);

        const arrow = component.showSortArrow;
        expect(desc).toBe(false);
      });
    });

    describe('rows', () => {
      it('can receive rows', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
        expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(false);
        component.columnHeadersLogic.rows = rows;
        expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(true);
      });
    });

    describe('sortRows', () => {
      it('can sort rows', () => {
        component.columnHeadersLogic.addSort('name', DataType.String);
        expect(component.columnHeadersLogic.rows).toEqual([]);

        component.columnHeadersLogic.comparer = (ow1: object, row2: object, fieldName: string, dataType: DataType)=>{
          return 1;
        }
        component.columnHeadersLogic.rows = [...rows];
        component.columnHeadersLogic.sortRows();
        expect(component.columnHeadersLogic.rows === rows).toBeFalsy();
      });

      it('sort Rows else case',()=>{
        component.columnHeadersLogic.comparer = (ow1: object, row2: object, fieldName: string, dataType: DataType)=>{
          return 0;
        }
        component.columnHeadersLogic.rows = [];
        component.columnHeadersLogic.rows = [...rows];
        component.columnHeadersLogic.sortRows();
        expect(component.columnHeadersLogic.rows === rows).toBeFalsy();
      });
    });
  });

  // commented legacy tests remain unchanged

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
