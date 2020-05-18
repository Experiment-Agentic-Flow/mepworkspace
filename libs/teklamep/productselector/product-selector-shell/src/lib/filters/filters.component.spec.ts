/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { using } from 'jasmine-test-cases';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import '@contentselectorworkspacenew/shared/set-extend';
import { FiltersComponentDataMocks } from './filters.component.mocks';
import { FiltersComponent } from './filters.component';
import * as fromPSShellAction from './../+state/ps-shell.actions';

import {
  Value,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { SharedUtilsPipesMarkTextModule } from '@contentselectorworkspacenew/shared/utils/pipes/mark-text';
import { keyCodes } from '@contentselectorworkspacenew/ps/util';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import {
  ErrorState,
  ProductsState,
  FiltersState,
  TrimbleIdState
} from '../+state/ps-shell.reducer';
import { Store } from '@ngrx/store';
import DataSource from 'devextreme/data/data_source';

describe('FiltersComponent', () => {
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let inputElement: any;
  let store: MockStore<{
    Error: ErrorState;
    Products: ProductsState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
  }>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        HttpClientTestingModule,
        SharedDevextremeTestDoublesModule,
        SharedUtilsPipesMarkTextModule,
        SharedLoadingScreenModule
      ],
      declarations: [FiltersComponent],
      providers: [
        provideMockStore({
          initialState: FiltersComponentDataMocks.mockedState
        }),
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false }
          }
        }
      ]
    }).compileComponents();

    store = TestBed.get<
      Store<{
        Error: ErrorState;
        Products: ProductsState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
      }>
    >(Store);

    fixture = TestBed.createComponent(FiltersComponent);

    component = fixture.componentInstance;
    fixture.detectChanges();
    inputElement = document.createElement(FiltersComponentDataMocks.divElement);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit - no data in state', () => {
    spyOn(component as any, 'subscribeCategories');
    spyOn(component as any, 'subscribeManufacturers');
    spyOn(component as any, 'subscribeDiameters');
    spyOn(component as any, 'subscribeLoadingScreen');

    component.ngOnInit();

    expect((component as any).subscribeLoadingScreen).toHaveBeenCalledTimes(1);
    expect((component as any).subscribeDiameters).toHaveBeenCalledTimes(1);
    expect((component as any).subscribeManufacturers).toHaveBeenCalledTimes(1);
  });

  using
    .cases(
      [{ value: 'DN12', sortingValue: 132 }, 'DN12'],
      [undefined, undefined],
      [null, undefined],
      [{ value: undefined, sortingValue: null }, undefined]
    )
    .it(
      'Select current diameter ',
      (diameter: Value, expectDiameterValue: string) => {
        spyOn((component as any).filtersStore, 'dispatch');

        (component as any).selectCurrentDiameter(diameter);

        expect((component as any).filtersStore.dispatch).toHaveBeenCalledWith(
          fromPSShellAction.changeDiameter({ newDiameter: expectDiameterValue })
        );
      }
    );

  using
    .cases(
      [
        FiltersComponentDataMocks.diametersList,
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.editProduct,
        undefined,
        false,
        0
      ],
      [
        FiltersComponentDataMocks.diametersList,
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.editProduct,
        undefined,
        true,
        1
      ],
      [
        FiltersComponentDataMocks.diametersList,
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.editProductWithAExistingDiameter,
        FiltersComponentDataMocks.currentDimaeter,
        true,
        1
      ],
      [
        FiltersComponentDataMocks.diametersList,
        FiltersComponentDataMocks.manufacturers,
        null,
        undefined,
        false,
        0
      ],
      [
        null,
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.editProduct,
        undefined,
        false,
        0
      ],
      [
        FiltersComponentDataMocks.diametersList,
        [],
        FiltersComponentDataMocks.editProduct,
        undefined,
        false,
        0
      ],
      [[], [], FiltersComponentDataMocks.editProduct, undefined, false, 0]
    )
    .it(
      'preselectDiameter',
      (
        diametersList: Value[],
        manufacturersList: Manufacturer[],

        editProductParsed,
        currentDiameter,
        setEditDiameterFirstTime,
        callsSelectCurrentDiameter
      ) => {
        component.firstTimeToEdit = setEditDiameterFirstTime;
        spyOn(component as any, 'selectCurrentDiameter').and.callThrough();

        store.setState({
          ...FiltersComponentDataMocks.mockedState,
          Filters: {
            ...FiltersComponentDataMocks.mockedState.Filters,
            diameters: diametersList,
            manufacturers: manufacturersList
          },
          Products: {
            ...FiltersComponentDataMocks.mockedState.Products,
            editProduct: editProductParsed
          }
        });
        expect((component as any).selectCurrentDiameter).toHaveBeenCalledTimes(
          callsSelectCurrentDiameter
        );
        expect(component.currentDiameter).toEqual(currentDiameter);
      }
    );

  using
    .cases(
      [undefined, undefined],
      [[], undefined],
      [
        FiltersComponentDataMocks.categoriesFromStore,
        FiltersComponentDataMocks.categories
      ]
    )
    .it('subscribeCategories', (categories, expectedCategories) => {
      spyOn(
        (component as any).filterService,
        'translateCategories'
      ).and.returnValue(expectedCategories);
      store.setState({
        ...FiltersComponentDataMocks.mockedState,
        Filters: {
          ...FiltersComponentDataMocks.mockedState.Filters,
          categories
        }
      });
      // after we set categories on state the subscribeCategories will be called
      expect(component.categories).toEqual(expectedCategories);
      expect(
        (component as any).filterService.translateCategories
      ).toHaveBeenCalledTimes(1);
    });

  using
    .cases(
      [undefined, [], false],
      [[], [], false],
      [
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.manufacturers,
        true
      ],
      [
        FiltersComponentDataMocks.manufacturers,
        FiltersComponentDataMocks.manufacturers,
        false
      ]
    )
    .it(
      'subscribeManufacturers',
      (
        manufacturersMock,
        expectedManufacturerList,
        setEditDiameterFirstTime
      ) => {
        component.firstTimeToEdit = setEditDiameterFirstTime;
        store.setState({
          ...FiltersComponentDataMocks.mockedState,
          Filters: {
            ...FiltersComponentDataMocks.mockedState.Filters,
            manufacturers: manufacturersMock
          }
        });
        // after we set manufacturer on state the subscribeManufacturers will be called
        expect(component.manufacturers).toEqual(expectedManufacturerList);
      }
    );
  using
    .cases(
      [[], []],
      [undefined, []],
      [null, []],
      [
        FiltersComponentDataMocks.ungroupedDiameters,
        FiltersComponentDataMocks.groupedDiameters.store.data
      ]
    )
    .it('groupDiameters', (ungroupedDiametersList, groupedDiametersList) => {
      store.setState({
        ...FiltersComponentDataMocks.mockedState,
        Filters: {
          ...FiltersComponentDataMocks.mockedState.Filters,
          diameters: ungroupedDiametersList
        }
      });
      const groupedDiameters = (component as any).groupDiameters(
        ungroupedDiametersList
      );
      // This has to be done in order to access diameter list from DataSource
      expect(groupedDiameters.store()._array).toEqual(groupedDiametersList);
    });

  using
    .cases(
      [[], undefined, 0],
      [undefined, undefined, 0],
      [
        FiltersComponentDataMocks.ungroupedDiameters,
        FiltersComponentDataMocks.groupedDiameters,
        1
      ]
    )
    .it(
      'subscribeDiameters',
      (
        diameters: Array<Value>,
        groupedDiameters: DataSource,
        callGroupDiameter: number
      ) => {
        spyOn(component as any, 'groupDiameters').and.returnValue(
          groupedDiameters
        );

        spyOn((component as any).filtersStore, 'dispatch');
        store.setState({
          ...FiltersComponentDataMocks.mockedState,
          Filters: {
            ...FiltersComponentDataMocks.mockedState.Filters,
            diameters
          }
        });

        // after we set diameters on state the subscribeDiameters will be called
        expect(component.groupedDiameters).toEqual(groupedDiameters);

        expect((component as any).groupDiameters).toHaveBeenCalledTimes(
          callGroupDiameter
        );
      }
    );

  using
    .cases([true, true, true], [false, false, false])
    .it(
      'subscribeLoadingScreen',
      (
        showCategoriesLoadingScreen,
        showManufacturersLoadingScreen,
        showDiametersLoadingScreen
      ) => {
        store.setState({
          ...FiltersComponentDataMocks.mockedState,
          Filters: {
            ...FiltersComponentDataMocks.mockedState.Filters,
            showCategoriesLoadingScreen,
            showManufacturersLoadingScreen,
            showDiametersLoadingScreen
          }
        });
        // after we set diameters on state the subscribeDiameters will be called
        expect(component.showCategoriesLoadingScreen).toBe(
          showCategoriesLoadingScreen
        );
        expect(component.showManufacturersLoadingScreen).toBe(
          showManufacturersLoadingScreen
        );
        expect(component.showDiametersLoadingScreen).toBe(
          showDiametersLoadingScreen
        );
      }
    );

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
        expect(component.currentCategory).toBeUndefined();
        expect(component.currentManufacturers).toEqual([]);
        expect(component.currentDiameter).toBeUndefined();
      }
    );

  using
    .cases(
      [FiltersComponentDataMocks.categories[0].name, 0],
      ['testCategories', 2],
      [FiltersComponentDataMocks.categories[0].name, 0],
      [FiltersComponentDataMocks.manufacturerNames[0], 2],
      ['testManufacturer', 2],
      [FiltersComponentDataMocks.manufacturerNames[0], 2]
    )
    .it(
      'inputValueChangeforCategoriesAndManufacturers',
      (targetValue, adjustEventClassList) => {
        // Save the initial class list length for validations.
        const initialClassListLength = inputElement.classList.length;

        // Create the event.
        const event = {
          component: {
            open: () => {}
          },
          element: {
            classList: inputElement.classList
          },
          event: {
            target: {
              value: targetValue
            }
          }
        };

        spyOn(document, 'querySelector').and.callFake(() => {
          return inputElement;
        });

        component.inputValueChangeForDropdowns(
          event,
          FiltersComponentDataMocks.categories
        );

        const expectedLength = initialClassListLength + adjustEventClassList;
        expect(component.currentElement.classList.length).toEqual(
          expectedLength
        );
        expect(component.dropdownContent.classList.length).toEqual(
          expectedLength
        );
      }
    );

  using
    .cases(['test', 2], ['DN', 0])
    .it('inputValueChangeforDiameters', (targetValue, adjustEventClassList) => {
      // Save the initial class list length for validations.
      const initialClassListLength = inputElement.classList.length;

      // Create the event.
      const event = {
        component: {
          open: () => {}
        },
        element: {
          classList: inputElement.classList
        },
        event: {
          target: {
            value: targetValue
          }
        }
      };

      component.diametersList =
        FiltersComponentDataMocks.diametersWithoutNullValues;

      spyOn(document, 'querySelector').and.callFake(() => {
        return inputElement;
      });

      component.inputValueChangeForDiameters(event);

      const expectedLength = initialClassListLength + adjustEventClassList;
      expect(component.currentElement.classList.length).toEqual(expectedLength);
      expect(component.dropdownContent.classList.length).toEqual(
        expectedLength
      );
    });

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
        {
          event: { keyCode: keyCodes.Tab },
          component: {
            opened: false,
            field: () => FiltersComponentDataMocks.fieldMock
          }
        },
        1
      ],
      [
        {
          event: { keyCode: keyCodes.Tab },
          component: {
            opened: true,
            field: () => FiltersComponentDataMocks.fieldMock
          }
        },
        0
      ],
      [
        {
          event: { keyCode: 12 },
          component: {
            opened: false,
            field: () => FiltersComponentDataMocks.fieldMock
          }
        },
        0
      ]
    )
    .it('test if dropdown opens on key up', (event, expectedNumberOfCalls) => {
      spyOn(event.component.field(), 'click');
      component.openList(event);
      fixture.detectChanges();

      expect(event.component.field().click).toHaveBeenCalledTimes(
        expectedNumberOfCalls
      );
    });

  using
    .cases(
      [
        {
          currentElement: 1,
          element: {
            instance: {
              element: () => {
                return 1;
              },
              close: () => {}
            }
          }
        },
        1
      ],
      [
        {
          currentElement: 1,
          element: {
            instance: {
              element: () => {
                return 0;
              },
              close: () => {}
            }
          }
        },
        0
      ]
    )
    .it('test reset search text on close dropdown', (input, callTimes) => {
      component.currentElement = input.currentElement;
      spyOn(component as any, 'removeMarginDropdown').and.callFake(() => {});

      component.resetSearchTextOnCloseDropdown(input.element);

      expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(
        callTimes
      );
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

        expect(component.currentManufacturers).toEqual([]);
        expect(component.currentDiameter).toBeUndefined();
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

        expect(component.currentDiameter).toBeUndefined();
        expect((component as any).filtersStore).toBeTruthy();
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(
      [{ value: '120', sortingValue: 132 }, null, 1],

      [{ value: '120', sortingValue: null }, undefined, 1],
      [null, { value: '70', sortingValue: 82 }, 1],
      [null, undefined, 0]
    )
    .it(
      'test select diameter value changed event',
      (value, previousValue, expectedNumberOfCalls) => {
        spyOn(component as any, 'selectCurrentDiameter');

        const event = {
          value,
          previousValue
        };
        component.selectDiameter(event);
        expect((component as any).selectCurrentDiameter).toHaveBeenCalledTimes(
          expectedNumberOfCalls
        );
      }
    );

  using
    .cases(
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              }
            }
          },
          element: 1,
          contains: false
        },
        true
      ],
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              }
            }
          },
          element: 0,
          contains: false
        },
        false
      ]
    )
    .it('testDisplayRedBorder', (input, expectedResult) => {
      component.currentElement = input.element;
      component.inputContains = input.contains;

      const result = (component as any).displayRedBorder(input.event);

      expect(result).toEqual(expectedResult);
    });

  it('test reset filters', () => {
    spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {});

    component.currentCategory = 'test';
    component.currentManufacturers = ['test1', 'test2'];
    component.searchInput = 'test';
    component.currentDiameter = FiltersComponentDataMocks.diametersList[0];

    component.resetFilters();

    expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.currentCategory).toEqual(null);
    expect(component.currentManufacturers).toEqual([]);
    expect(component.searchInput).toEqual(null);
    expect(component.currentDiameter).toEqual(null);
  });

  using
    .cases(
      [null, null, null, null, true],
      [undefined, {}, undefined, undefined, true],
      [
        FiltersComponentDataMocks.categories[0].name,
        undefined,
        FiltersComponentDataMocks.searchInputs[0],
        null,
        false
      ],
      [
        null,
        FiltersComponentDataMocks.manufacturers,
        null,
        FiltersComponentDataMocks.diametersWithoutNullValues[0].value,
        false
      ]
    )
    .it(
      'test reset filter button is disabled',
      (category, manufacturers, searchInput, diameter, expectedResult) => {
        component.currentCategory = category;
        component.currentManufacturers = manufacturers;
        component.searchInput = searchInput;
        component.currentDiameter = diameter;

        expect(component.disableResetButton()).toBe(expectedResult);
      }
    );
});
