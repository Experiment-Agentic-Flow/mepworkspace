/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxSelectBoxModule,
  DxTextBoxModule,
  DxTagBoxModule,
  DxAutocompleteModule
} from 'devextreme-angular';
import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';

import '@contentselectorworkspacenew/shared/set-extend';
import { FiltersComponentDataMocks } from './filters.component.mocks';
import { FiltersComponent } from './filters.component';

import {
  FilterItem,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { keyCodes } from '@contentselectorworkspacenew/ps/util';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let inputElement: any;

  const testCategories: FilterItem[] = [
    { id: 'id_butterfly_valve', name: 'test_butterfly_valve' },
    { id: 'id_ball_valve', name: 'test_ball_valve' }
  ];

  const testManufacturers: FilterItem[] = [
    { id: 'id_manufacturer_1', name: 'manufacturer_1' },
    { id: 'id_manufacturer_2', name: 'manufacturer_2' }
  ];

  const testDiameters: Set<Value> = new Set<Value>([
    { type: 'DN', value: 'DN15', sortingValue: 12 },
    { type: 'Milimeters', value: '40', sortingValue: 40 }
  ]);

  const initialState = {
    Filters: {
      categories: [],
      manufacturers: [],
      diameters: [],

      selectedCategory: null,
      selectedManufacturers: null,
      selectedDiameter: null
    },
    Error: {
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
        DxTagBoxModule,
        DxAutocompleteModule,
        SharedUtilsPipesMarkTextModule
      ],
      declarations: [FiltersComponent],
      providers: [provideMockStore({ initialState })]
    }).compileComponents();

    fixture = TestBed.createComponent(FiltersComponent);
    // Create the input element. Use a copy of it.
    inputElement = Object.assign(
      fixture.debugElement.query(By.css('.input')).nativeElement
    );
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
      [undefined, undefined, undefined, undefined],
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
    .cases(
      ['Danfoss', 'Danfos', 1, null, null, null],
      ['Dan', 'Dan', 0, undefined, [], undefined]
    )
    .it(
      'test TextBox value changed event',
      (
        value,
        previousValue,
        expectedNumberOfCalls,
        expectedCurrentCategory,
        expectedCurrentManufacturers,
        expectedCurrentDiameter
      ) => {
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
        expect(component.currentCategory).toEqual(expectedCurrentCategory);
        expect(component.currentManufacturers).toEqual(
          expectedCurrentManufacturers
        );
        expect(component.currentDiameter).toEqual(expectedCurrentDiameter);
      }
    );

  using
    .cases(
      [
        testCategories[0].name,
        0,
        { opened: true, instance: { open: () => {} } }
      ],
      ['testCategories', 2, { opened: true, instance: { open: () => {} } }],
      [
        testCategories[0].name,
        0,
        { opened: false, instance: { open: () => {} } }
      ],
      [
        testManufacturers[0].name,
        2,
        { opened: true, instance: { open: () => {} } }
      ],
      ['testManufacturer', 2, { opened: true, instance: { open: () => {} } }],
      [
        testManufacturers[0].name,
        2,
        { opened: false, instance: { open: () => {} } }
      ]
    )
    .it(
      'inputValueChangeforCategoriesAndManufacturers',
      (targetValue, adjustEventClassList, filterComponent) => {
        // Save the initial class list length for validations.
        const initialClassListLength = inputElement.classList.length;

        // Create the event.
        const event = {
          element: {
            classList: inputElement.classList
          },
          event: {
            target: {
              value: targetValue
            }
          }
        };

        spyOn(filterComponent.instance, 'open').and.callFake(() => {});

        spyOn(document, 'querySelector').and.callFake(() => {
          return inputElement;
        });

        component.inputValueChangeForDropwdowns(
          event,
          filterComponent,
          testCategories
        );

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentEvent.length).toEqual(expectedLength);
        expect(component.dropdownContent.length).toEqual(expectedLength);
      }
    );

  using
    .cases(
      ['test', 2, { opened: true, instance: { open: () => {} } }],
      ['DN', 0, { opened: false, instance: { open: () => {} } }]
    )
    .it(
      'inputValueChangeforDiameters',
      (targetValue, adjustEventClassList, filterComponent) => {
        // Save the initial class list length for validations.
        const initialClassListLength = inputElement.classList.length;

        // Create the event.
        const event = {
          element: {
            classList: inputElement.classList
          },
          event: {
            target: {
              value: targetValue
            }
          }
        };

        component.diametersSet = testDiameters;

        spyOn(filterComponent.instance, 'open').and.callFake(() => {});

        spyOn(document, 'querySelector').and.callFake(() => {
          return inputElement;
        });

        component.inputValueChangeForDiameters(event, filterComponent);

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentEvent.length).toEqual(expectedLength);
        expect(component.dropdownContent.length).toEqual(expectedLength);
      }
    );

  it('remove margin dropdown with null event', () => {
    spyOn(inputElement.classList, 'remove').and.callFake(() => {});
    (component as any).removeMarginDropdown(null, inputElement.classList);
    expect(inputElement.classList.remove).toHaveBeenCalledTimes(0);
  });

  it('add margin dropdown with null event', () => {
    spyOn(inputElement.classList, 'add').and.callFake(() => {});

    (component as any).addMarginDropdown(null, inputElement.classList);
    expect(inputElement.classList.add).toHaveBeenCalledTimes(0);
  });

  using
    .cases(
      [
        { opened: false, instance: { open: () => {} } },
        { event: { keyCode: keyCodes.Tab } },
        1
      ],
      [
        { opened: true, instance: { open: () => {} } },
        { event: { keyCode: keyCodes.Tab } },
        0
      ],
      [
        { opened: true, instance: { open: () => {} } },
        { event: { keyCode: 12 } },
        0
      ]
    )
    .it(
      'test if dropdown opens on key up',
      (filterComponent, event, expectedNumberOfCalls) => {
        spyOn(filterComponent.instance, 'open');
        component.openList(event, filterComponent);
        fixture.detectChanges();

        expect(filterComponent.instance.open).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  it('test reset search text on close dropdown', () => {
    spyOn(component as any, 'removeMarginDropdown').and.callFake(() => {});

    component.resetSearchTextOnCloseDropdown();

    expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      ['VALVE', 'VALVE', 0],
      ['VALVE', 'THREEWAYVALVE', 1],
      ['VALVE', undefined, 1],
      [null, undefined, 0]
    )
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
      ],
      ['610d77e2-bf5f-4254-a8ce-1f1cc78fbf99', undefined, 1],
      [null, undefined, 0]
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
    .cases(
      [{ value: '120', sortingValue: 132 }, null, 1],
      [
        { value: '120', sortingValue: 132 },
        { value: '120', sortingValue: 132 },
        0
      ],
      [
        { value: '120', sortingValue: 132 },
        { value: '70', sortingValue: 82 },
        1
      ],
      [
        { value: '120', sortingValue: null },
        { value: '70', sortingValue: 82 },
        1
      ],
      [{ value: '120', sortingValue: null }, undefined, 1],
      [null, { value: '70', sortingValue: 82 }, 1],
      [null, undefined, 0]
    )
    .it(
      'test select diameter value changed event',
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
