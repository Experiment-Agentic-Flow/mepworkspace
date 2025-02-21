import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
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
      declarations: [SortingColumnHeaderComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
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

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should accept new sorts', () => {
    component.columnHeadersLogic.addSort('name', DataType.String);
    expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
    component.columnHeadersLogic.addSort('qty', DataType.String);
    expect(component.columnHeadersLogic.sortInfos.length).toBe(2);

    //   expect(component.sortLevel).toBe(0);

      const desc = component.sortingDescending;
      expect(desc).toBe(false);

      const arrow = component.showSortArrow;
      expect(desc).toBe(false);

    // fixture.detectChanges();
    // helper.mustHaveIds(['arrow3']);
    // expect(component.sortAscending).toBeFalsy();

    // // Sort again, to be ascending
    // let sortBy = nameof<MEPEstimateDto>('modifiedDate');
    // component.sort(sortBy);
    // fixture.detectChanges();
    // expect(component.sortAscending).toBeTruthy();

    // Sort by name twice
    // sortBy = nameof<MEPEstimateDto>('name');
    // component.sort(sortBy);
    // component.onKeyUpColumnHeader({ keyCode: Key.Escape } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // component.onKeyUpColumnHeader({ keyCode: Key.Space } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // expect(component.showSortIcon(sortBy)).toBeTruthy();
    // helper.mustHaveIds(['arrow1']);

    // sortBy = nameof<MEPEstimateDto>('estimatorName');
    // component.sort(sortBy);
    // component.onKeyUpColumnHeader({ keyCode: Key.Enter } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // expect(component.showSortIcon(sortBy)).toBeTruthy();
    // helper.mustHaveIds(['arrow2']);
  });

  it('can receive rows', () => {
    component.columnHeadersLogic.addSort('name', DataType.String);
    expect(component.columnHeadersLogic.sortInfos.length).toBe(1);
    expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(false);
    component.columnHeadersLogic.rows = rows;
    expect(component.columnHeadersLogic.rowsHaveBeenSet).toBe(true);
  });

  it('can sort rows', () => {
    component.columnHeadersLogic.addSort('name', DataType.String);
    expect(component.columnHeadersLogic.rows).toEqual([]);
    
    // tslint:disable-next-line: arrow-return-shorthand
    component.columnHeadersLogic.comparer = (ow1: object, row2: object, fieldName: string, dataType: DataType)=>{ return 1;}
    component.columnHeadersLogic.rows = [...rows];
    component.columnHeadersLogic.sortRows();
    expect(component.columnHeadersLogic.rows === rows).toBeFalsy();

  });

  it('sort Rows else case',()=>{
     // tslint:disable-next-line: arrow-return-shorthand
     component.columnHeadersLogic.comparer = (ow1: object, row2: object, fieldName: string, dataType: DataType)=>{ return 0;}
     component.columnHeadersLogic.rows = [];
     component.columnHeadersLogic.rows = [...rows];
     component.columnHeadersLogic.sortRows();
     expect(component.columnHeadersLogic.rows === rows).toBeFalsy();
  })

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
    const spy = spyOn(component.onSortBy, 'emit').and.callThrough();
    component.onClick(new MouseEvent("click"));
    expect(spy).toHaveBeenCalled();
  });

  it('on focus and focus out', () => {
    component.onFocusEvent = undefined;
    component.onFocus();

    component.id = '1';
    component.onFocusEvent = new EventEmitter();
    const spy = spyOn(component.onFocusEvent, 'emit').and.callThrough();
    component.onFocus();
    expect(spy).toHaveBeenCalled();

    component.onFocusOutEvent = undefined;
    component.onFocus();
    component.onFocusOut();

    component.onFocusOutEvent = new EventEmitter();
    const spy1 = spyOn(component.onFocusOutEvent, 'emit').and.callThrough();
    component.onFocusOut();
    expect(spy1).toHaveBeenCalled();
  });

  it('should get getBackgroundColor', () => {
    component.backgroundColor = undefined;
    expect(component.getBackgroundColor).toBe('white');

    component.backgroundColor = 'black';
    expect(component.getBackgroundColor).toBe('black');
  });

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

  //   it('sortByColumn with "name" if sortAscending is true', () => {
  //     component.sortColumn = 'name';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.name = 'est name';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.name = 'estimate name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeTruthy();
  //   });

  //   it('sortByColumn with "name" if sortAscending is false', () => {
  //     component.sortColumn = 'name';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.name = 'est name';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.name = 'estimate name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeTruthy();
  //   });

  //   it('sortByColumn with "estimatorName" if sortAscending is true', () => {
  //     component.sortColumn = 'estimatorName';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.estimatorName = 'test estimator';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.estimatorName = 'test estimator name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeTruthy();
  //   });

  //   it('sortByColumn with "estimatorName" if sortAscending is false', () => {
  //     component.sortColumn = 'estimatorName';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.estimatorName = 'test estimator';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.estimatorName = 'test estimator name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeTruthy();
  //   });

  //   it('sortByColumn with "modifiedDate" if sortAscending is true', () => {
  //     component.sortColumn = 'modifiedDate';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.modifiedDate = new Date(2019, 7, 21);
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.modifiedDate = new Date(2019, 7, 21);
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeTruthy();
  //   });

  //   it('sortByColumn with "modifiedDate" if sortAscending is false', () => {
  //     component.sortColumn = 'modifiedDate';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.modifiedDate = new Date(2019, 7, 21);
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.modifiedDate = new Date(2019, 7, 21);
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeTruthy();
  //   });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
