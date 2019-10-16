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
import { FiltersComponent } from './filters.component';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { provideMockStore } from '@ngrx/store/testing';

import { using } from 'jasmine-test-cases';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import '@contentselectorworkspacenew/shared/set-extend';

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

  it('ngOnInit - no in state', () => {
    component.categories = undefined;
    component.manufacturers = undefined;
    component.groupedDiameters = undefined;

    spyOn((component as any).filtersStore, 'pipe').and.returnValues(
      of([]),
      of([]),
      of([])
    );

    component.ngOnInit();
    expect(component.categories).toEqual([]);
    expect(component.manufacturers).toEqual([]);

    expect(component.groupedDiameters.totalCount()).toBe(-1);
  });

  it('ngOnInit - data in state', () => {
    component.categories = undefined;
    component.manufacturers = undefined;
    component.groupedDiameters = undefined;

    const categories = [
      { id: 'VALVE', name: 'Globe valve' },
      { id: 'BALANCINGVALVE', name: 'Balancing valve' },
      { id: 'BALLVALVE', name: 'Ball valve' }
    ];

    const manufacturers = [
      {
        id: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99',
        name: 'Danfoss',
        productLineList: [
          {
            id: '18c3912b-e437-41d2-8566-5e6d654ee1df',
            name: 'Danfoss',
            manufacturerId: '610d77e2-bf5f-4254-a8ce-1f1cc78fbf99'
          }
        ]
      },
      {
        id: '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        name: 'IMI Hydronic Engineering',
        productLineList: [
          {
            id: 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac',
            name: 'IMI Hydronic Engineering',
            manufacturerId: '7c7b6415-eb1b-47f4-8bda-a2616e64de56'
          }
        ]
      }
    ];

    const diamaters = [
      {
        id: 'd70c1e78-9153-4419-bff1-4ce6f7829e88',
        'attributeSets.catalogArticle.data.Diameter1': 26.9,
        'attributeSets.catalogArticle.data.Diameter1Description': '3/4\'\'',
        'item.data.category': 'VALVE',
        'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
      },
      {
        id: '4dd3db8a-416f-46d7-8103-4fdcc337b7d8',
        'attributeSets.catalogArticle.data.Diameter1': 26.9,
        'attributeSets.catalogArticle.data.Diameter1Description': '3/4\'\'',
        'item.data.category': 'VALVE',
        'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
      },
      {
        id: '1d72c1e8-a0b7-417c-b00d-2d81aa0d038c',
        'attributeSets.catalogArticle.data.Diameter1': 139.7,
        'attributeSets.catalogArticle.data.Diameter1Description': 'DN125',
        'item.data.category': 'BUTTERFLYVALVE',
        'item.data.manufacturer': 'c8b6a325-068e-4af4-a575-3afb21e71f38',
        'item.data.productLine': '9c3c50d6-d67a-4cfc-8fa5-2ccaa88ba3c0'
      },
      {
        id: '8796440f-88f8-4f29-b985-546833c33b50',
        'attributeSets.catalogArticle.data.Diameter1': 35,
        'attributeSets.catalogArticle.data.Diameter1Description': '35',
        'item.data.category': 'BALANCINGVALVE',
        'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
      }
    ];

    const groupedDiameters = new DataSource({
      store: new ArrayStore({
        data: [
          {
            sortingValue: 26.9,
            type: 'Inches',
            value: '3/4\'\''
          },
          {
            sortingValue: 139.7,
            type: 'DN',
            value: 'DN125'
          },
          {
            sortingValue: 35,
            type: 'Milimeters',
            value: '35'
          }
        ],
        key: 'value'
      }),
      group: [{ getter: 'type', desc: true }]
    });

    spyOn((component as any).filtersStore, 'pipe').and.returnValues(
      of(categories),
      of(manufacturers),
      of(diamaters)
    );

    component.ngOnInit();
    expect(component.categories).toEqual(categories);
    expect(component.manufacturers).toEqual(manufacturers);

    expect(component.groupedDiameters.totalCount()).toBe(
      groupedDiameters.totalCount()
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
