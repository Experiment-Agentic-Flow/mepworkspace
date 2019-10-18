/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTagBoxModule
} from 'devextreme-angular';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';

import '@contentselectorworkspacenew/shared/set-extend';
import { FiltersComponentDataMocks } from './filters.component.mocks';
import { FiltersComponent } from './filters.component';
import { UtilsService } from '@contentselectorworkspacenew/es/util';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;

  const initialState = {
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],

      selectedCategory: null,
      selectedManufacturers: null,
      selectedDiameter: null,

      error: null
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxSelectBoxModule,
        HttpClientTestingModule,
        DxTextBoxModule,
        DxTagBoxModule
      ],
      declarations: [FiltersComponent],
      providers: [provideMockStore({ initialState }), UtilsService]
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  using
    .cases(
      [[], [], [], []],
      [
        FiltersComponentDataMocks.categoriesFromStore,
        FiltersComponentDataMocks.categories,
        FiltersComponentDataMocks.manufacturers,
        undefined
      ]
    )
    .it(
      'ngOnInit - no in state',
      (categories, expectedCategories, manufacturers, diameters) => {
        component.categories = undefined;
        component.manufacturers = undefined;
        component.groupedDiameters = undefined;

        spyOn((component as any).filtersStore, 'pipe').and.returnValues(
          of(categories),
          of(manufacturers),
          of(diameters)
        );
        spyOn(
          (component as any).filterService,
          'translateCategories'
        ).and.returnValue(expectedCategories);

        component.ngOnInit();
        expect(component.categories).toEqual(expectedCategories);
        expect(component.manufacturers).toEqual(manufacturers);

        if (diameters) {
          expect(component.groupedDiameters.totalCount()).toBe(-1);
        }
      }
    );

  it('ngOnInit - data in state', () => {
    component.categories = undefined;
    component.manufacturers = undefined;
    component.groupedDiameters = undefined;

    spyOn((component as any).filtersStore, 'pipe').and.returnValues(
      of(FiltersComponentDataMocks.categoriesFromStore),
      of(FiltersComponentDataMocks.manufacturers),
      of(FiltersComponentDataMocks.diameters)
    );

    spyOn(
      (component as any).filterService,
      'translateCategories'
    ).and.returnValue(FiltersComponentDataMocks.categories);

    component.ngOnInit();
    expect(component.categories).toEqual(FiltersComponentDataMocks.categories);
    expect(component.manufacturers).toEqual(
      FiltersComponentDataMocks.manufacturers
    );

    expect(component.groupedDiameters.totalCount()).toBe(
      FiltersComponentDataMocks.groupedDiameters.totalCount()
    );
  });

  using
    .cases(['Danfoss', 'Danfos', 1], ['Dan', 'Dan', 0])
    .it(
      'test TextBox value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn((component as any).filtersStore, 'dispatch').and.callFake(
          () => {}
        );

        const event = {
          value,
          previousValue
        };
        component.onSearch(event);

        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(['VALVE', 'VALVE', 0], ['VALVE', 'THREEWAYVALVE', 1])
    .it(
      'test selected category value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn((component as any).filtersStore, 'dispatch').and.callFake(
          () => {}
        );

        const event = {
          value,
          previousValue
        };
        component.selectCategory(event);

        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(
      [
        '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        0
      ],
      [
        '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        [
          '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
          'c8b6a325-068e-4af4-a575-3afb21e71f38'
        ],
        1
      ]
    )
    .it(
      'test selected manufacturers value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn((component as any).filtersStore, 'dispatch').and.callFake(
          () => {}
        );

        const event = {
          value,
          previousValue
        };
        component.selectManufacturers(event);

        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(['139.7', '139.7', 0], ['139.7', '35', 1])
    .it(
      'test selected category value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn((component as any).filtersStore, 'dispatch').and.callFake(
          () => {}
        );

        const event = {
          value,
          previousValue
        };
        component.selectDiameter(event);

        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );
});
