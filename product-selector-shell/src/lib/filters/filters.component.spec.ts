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

fdescribe('FiltersComponent', () => {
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
        'attributeSets.catalogArticle.data.Diameter1Description': "3/4''",
        'item.data.category': 'VALVE',
        'item.data.manufacturer': '7c7b6415-eb1b-47f4-8bda-a2616e64de56',
        'item.data.productLine': 'e8c78c32-0a5a-4d14-b5f9-7aec66c6c1ac'
      },
      {
        id: '4dd3db8a-416f-46d7-8103-4fdcc337b7d8',
        'attributeSets.catalogArticle.data.Diameter1': 26.9,
        'attributeSets.catalogArticle.data.Diameter1Description': "3/4''",
        'item.data.category': 'VALVE',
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
            value: "3/4''"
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
});
