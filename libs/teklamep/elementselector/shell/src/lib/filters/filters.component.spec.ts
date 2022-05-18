/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of } from 'rxjs';
import { Store } from '@ngrx/store';

import { using } from 'jasmine-test-cases';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import * as actions from '../+state/elementselector-shell.actions';
import * as util from '@hcworkspace/teklamep/elementselector/util';
import { FiltersComponent } from './filters.component';
import { FilterItem, Property } from '@hcworkspace/teklamep/shared/content-service';
import { keyCodes, UtilsService, SelectableProperties, MeasureUnit } from '@hcworkspace/teklamep/elementselector/util';
import { DevextremeTestDoublesModule, DxSelectBoxTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import {
  ErrorState,
  TreeViewState,
  SelectablePropertiesState,
  FiltersState,
  TrimbleIdState,
  EditComponentState,
  CommonPropertiesState,
} from '../+state/elementselector-shell.reducer';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

describe('FiltersComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    TreeView: TreeViewState;
    SelectableProperties: SelectablePropertiesState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
    EditComponent: EditComponentState;
    CommonProperties: CommonPropertiesState;
  }>;
  let component: FiltersComponent;
  let fixture: ComponentFixture<FiltersComponent>;
  let inputElement: any;

  const newValue = 'test_value';
  const noDataWarning = false;
  const testManufacturers = [
    {
      id: 'test_id',
      name: 'test_name',
      productLineList: [],
      categories: undefined,
      disabled: false,
    },
  ];
  const testSelectablePropContent: SelectableProperties = {
    type: [
      {
        displayValue: 'displayValue_Type',
        value: 'value_Type',
        measureUnit: MeasureUnit.none,
        sortingValue: 'sortingValue_Type',
        disabled: false,
        softSelected: false,
      },
    ],
    d1: [
      {
        displayValue: 'displayValue_D1',
        value: 'value_D1',
        measureUnit: MeasureUnit.DN,
        sortingValue: 'sortingValue_D1',
        disabled: false,
        softSelected: false,
      },
    ],
  };
  const testSelectablePropHeader: Property[] = [
    {
      propertyName: 'propertyName_1',
      sortingPropertyName: 'sortingPropertyName_1',
      translationKey: 'translationKey_1',
    },
    {
      propertyName: 'propertyName_2',
      sortingPropertyName: 'sortingPropertyName_2',
      translationKey: 'translationKey_2',
    },
  ];

  const mockedState = {
    Error: {
      error: newValue,
    },
    TreeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false,
    },
    SelectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false,
    },
    Filters: {
      discipline: 'test_discipline',
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsList: ['test-fitting'],
      areFiltersDisabled: false,
    },
    TrimbleId: {
      trimbleId: 'test_trimbleId',
    },
    EditComponent: {
      editComponent: undefined,
    },
    CommonProperties: {
      commonProperties: {},
    },
  };

  const testCategories: FilterItem[] = [
    { id: 'id_coupling', name: 'test_coupling' },
    { id: 'id_bend', name: 'test_bend' },
  ];

  const testShapes: FilterItem[] = [
    { id: 'Round', name: 'Round' },
    { id: 'Rectangular', name: 'Rectangular' },
  ];

  const testDisciplines: FilterItem[] = [
    { id: 'id_discipline_1', name: 'Piping' },
    { id: 'id_discipline_2', name: 'discipline_2' },
  ];

  const fieldMock = { click: () => {} };
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, TranslocoTestingModule],
      declarations: [FiltersComponent],
      providers: [
        provideMockStore({ initialState: mockedState }),
        UtilsService,
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            prodMode: true,
            missingHandler: { logMissingKey: false },
          },
        },
      ],
    }).compileComponents();
    store = TestBed.inject<
      Store<{
        Error: ErrorState;
        TreeView: TreeViewState;
        SelectableProperties: SelectablePropertiesState;
        Filters: FiltersState;
        TrimbleId: TrimbleIdState;
        EditComponent: EditComponentState;
        CommonProperties: CommonPropertiesState;
      }>
    >(Store) as MockStore<{
      Error: ErrorState;
      TreeView: TreeViewState;
      SelectableProperties: SelectablePropertiesState;
      Filters: FiltersState;
      TrimbleId: TrimbleIdState;
      EditComponent: EditComponentState;
      CommonProperties: CommonPropertiesState;
    }>;
    fixture = TestBed.createComponent(FiltersComponent);

    component = fixture.componentInstance;
    fixture.detectChanges();
    inputElement = document.createElement('div');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit - categories - no data', () => {
    (component as any).categories = undefined;
    (component as any).currentFitting = undefined;
    const state = {
      fittingsList: [],
      discipline: 'Piping',
      fitting: null,
    };

    spyOn((component as any).filtersStore, 'pipe').and.returnValue(of(state));
    component.ngOnInit();

    expect(component.categories).toEqual(undefined);
    expect(component.currentFitting).toEqual(undefined);
  });

  it('ngOnInit - categories', () => {
    (component as any).categories = undefined;
    (component as any).currentFitting = undefined;

    const expectedCategories = [
      { id: 'bend', name: 'en.bend' },
      { id: 'endpiece', name: 'en.endpiece' },
    ];
    const translatedCategories = ['en.bend', 'en.endpiece'];
    const expectedCurrentFitting = { id: 'bend', name: 'en.bend' };
    const expectedDisabledFilters = true;
    const state = {
      fittingsList: ['bend', 'endpiece'],
      discipline: 'Piping',
      fitting: 'bend',
      areFiltersDisabled: true,
    };

    spyOn((component as any).filtersStore, 'pipe').and.returnValue(of(state));
    spyOn((component as any).translocoService, 'selectTranslate').and.returnValue(of(translatedCategories));
    component.ngOnInit();

    expect(component.categories).toEqual(expectedCategories);
    expect(component.currentFitting).toEqual(expectedCurrentFitting);
    expect(component.disabledFilters).toEqual(expectedDisabledFilters);
  });

  it('ngOnInit - disciplines', () => {
    // Because the component is created ngOnInit is called first by beforeEach.
    // We need to reset the state for disciplines.
    (component as any).disciplines = undefined;

    component.ngOnInit();

    expect(component.disciplines).toBe(util.disciplines);
  });

  using
    .cases(
      [
        'ventilation',
        actions.changeDiscipline({
          newDiscipline: 'Ventilation',
        }),
      ],
      [
        undefined,
        actions.changeDiscipline({
          newDiscipline: 'Piping',
        }),
      ]
    )
    .it('ngOnInit - initialize discipline', (discipline, parameterToHaveBeenCalledWith) => {
      spyOnProperty(UserConfig, 'Discipline').and.returnValue(discipline);

      spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {});
      component.ngOnInit();
      expect((component as any).filtersStore.dispatch).toHaveBeenCalledWith(parameterToHaveBeenCalledWith);
    });

  using
    .cases(
      // undefined disciplines
      [undefined, undefined, undefined, 0],
      // undefined initial discipline
      [undefined, testDisciplines[0], testShapes[0], 3],
      // the previous discipline is the same with the event discipline
      [testDisciplines[0], testDisciplines[0], undefined, 1],
      // the previous discipline is different than the event discipline
      [testDisciplines[1], testDisciplines[0], testShapes[0], 3]
    )
    .it(
      'selectDiscipline',
      (initialDiscipline, expectedCurrentDiscipline, expectedCurrentShape, expectedDispatchCalls) => {
        // Because the component is created ngOnInit is called first by beforeEach.
        // We need to reset the state for disciplines.
        (component as any).currentDiscipline = initialDiscipline;

        spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {
          return of(false);
        });

        const event = {
          element: {
            classList: inputElement.classList,
          },
          itemData: expectedCurrentDiscipline,
        };
        component.selectDiscipline(event);

        expect(component.currentShape).toEqual(expectedCurrentShape);
        expect(component.currentDiscipline).toEqual(expectedCurrentDiscipline);
        expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(expectedDispatchCalls);
      }
    );

  using
    .cases(
      [undefined, undefined, 0, undefined, undefined, true],
      [undefined, [], 0, undefined, undefined, true],
      [
        undefined,
        ['coupling', 'bend'],
        1,
        ['en.coupling', 'en.bend'],
        [
          { id: 'bend', name: 'en.bend' },
          { id: 'coupling', name: 'en.coupling' },
        ],
        true,
      ],
      [
        'bend',
        ['coupling', 'bend'],
        1,
        ['en.coupling', 'en.bend'],
        [
          { id: 'bend', name: 'en.bend' },
          { id: 'coupling', name: 'en.coupling' },
        ],
        true,
      ],
      [
        'flowpath',
        ['coupling', 'bend'],
        1,
        ['en.coupling', 'en.bend'],
        [
          { id: 'bend', name: 'en.bend' },
          { id: 'coupling', name: 'en.coupling' },
        ],
        false,
      ],
      [
        'flowpathrect',
        ['coupling', 'bend'],
        1,
        ['en.coupling', 'en.bend'],
        [
          { id: 'bend', name: 'en.bend' },
          { id: 'coupling', name: 'en.coupling' },
        ],
        false,
      ]
    )
    .it(
      'populateAndTranslateCategories',
      (
        fitting,
        untranslatedCategories,
        selectTranslateCalledTimes,
        translatedCategories,
        expectedCategories,
        expectedIsFitting
      ) => {
        spyOn((component as any).translocoService, 'selectTranslate').and.returnValue(of(translatedCategories));
        component.categories = undefined;
        component.isFitting = true;

        (component as any).populateAndTranslateCategories(untranslatedCategories, fitting);

        expect((component as any).translocoService.selectTranslate).toHaveBeenCalledTimes(selectTranslateCalledTimes);
        expect(component.categories).toEqual(expectedCategories);
        expect(component.isFitting).toEqual(expectedIsFitting);
      }
    );

  using
    .cases(
      // undefined shape
      [undefined, undefined, 0],
      // undefined initial shape
      [undefined, testShapes[0], 2],
      // the previous shape is the same with the event shape
      [testShapes[0], testShapes[0], 1],
      // the previous shape is different than the event shape
      [testShapes[1], testShapes[0], 2]
    )
    .it('selectShape', (initialShape, expectedCurrentShape, expectedDispatchCalls) => {
      // Because the component is created ngOnInit is called first by beforeEach.
      // We need to reset the state for current shape.
      (component as any).currentShape = initialShape;

      spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {
        return of(true);
      });
      spyOn((component as any).aptrinsicService, 'aptrinsicTrack').and.callFake(() => {});

      const event = {
        element: {
          classList: inputElement.classList,
        },
        itemData: expectedCurrentShape,
      };
      component.selectShape(event);

      expect(component.currentShape).toEqual(expectedCurrentShape);
      expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(expectedDispatchCalls);
    });

  using
    .cases(
      // undefined fitting
      [undefined, undefined, 0],
      // undefined initial fitting
      [undefined, testCategories[0], 1],
      // the previous fitting is the same with the event fitting
      [testCategories[0], testCategories[0], 0],
      // the previous fitting is different than the event fitting
      [testCategories[1], testCategories[0], 1]
    )
    .it('selectFitting', (initialFitting, expectedCurrentFitting, expectedDispatchCalls) => {
      // Because the component is created ngOnInit is called first by beforeEach.
      // We need to reset the state for current fitting.
      (component as any).currentFitting = initialFitting;

      spyOn((component as any).filtersStore, 'dispatch').and.callFake(() => {
        return of(true);
      });
      spyOn((component as any).aptrinsicService, 'aptrinsicTrack').and.callFake(() => {});

      const event = {
        element: {
          classList: inputElement.classList,
        },
        itemData: expectedCurrentFitting,
      };
      component.selectFitting(event);

      expect(component.currentFitting).toEqual(expectedCurrentFitting);
      expect((component as any).filtersStore.dispatch).toHaveBeenCalledTimes(expectedDispatchCalls);
    });

  using
    .cases(
      // starts with (remove)
      [testDisciplines[0].name, 0],
      // doesn't starts with (add)
      ['testDiscipline', 2]
    )
    .it('inputValueChangeforDisciplines', (targetValue, adjustEventClassList) => {
      // Use test disciplines for input.
      (component as any).disciplines = testDisciplines;

      // Save the initial class list length for validations.
      const initialClassListLength = inputElement.classList.length;

      // Create the event.
      const event = {
        element: {
          classList: inputElement.classList,
        },
        event: {
          target: {
            value: targetValue,
          },
        },
        component: {
          open: () => {},
        },
      };

      spyOn(document, 'querySelector').and.callFake(() => {
        return inputElement;
      });

      component.inputValueChange(event, component.disciplines);

      const expectedLength = initialClassListLength + adjustEventClassList;
      expect(component.currentElement.classList.length).toEqual(expectedLength);
      expect(component.dropdownContent.classList.length).toEqual(expectedLength);
    });

  using
    .cases(
      // starts with (remove)
      [testCategories[0].name, 0],
      // doesn't starts with (add)
      ['testCategories', 2]
    )
    .it('inputValueChangeforFittings', (targetValue, adjustEventClassList) => {
      // Use test categories for input.
      (component as any).categories = testCategories;
      component.isFitting = true;
      component.currentFitting = testCategories[0];
      fixture.detectChanges();

      // Save the initial class list length for validations.
      const initialClassListLength = inputElement.classList.length;

      // Create the event.
      const event = {
        element: {
          classList: inputElement.classList,
        },
        event: {
          target: {
            value: targetValue,
          },
        },
        component: {
          open: () => {},
        },
      };

      spyOn(document, 'querySelector').and.callFake(() => {
        return inputElement;
      });

      component.inputValueChange(event, component.categories);

      const expectedLength = initialClassListLength + adjustEventClassList;
      expect(component.currentElement.classList.length).toEqual(expectedLength);
      expect(component.dropdownContent.classList.length).toEqual(expectedLength);
    });

  using
    .cases(
      [
        {
          dropdownValue: 'testDiscipline_1',
          disciplineName: 'testDiscipline_1',
          dropdownElement: { classList: { add: () => {}, remove: () => {} } },
        },
        0,
      ],
      [
        {
          dropdownValue: 'testDiscipline_1',
          disciplineName: 'testDiscipline_1',
          dropdownElement: undefined,
        },
        1,
      ],
      [
        {
          dropdownValue: 'testDiscipline_1',
          disciplineName: 'testDiscipline_2',
          dropdownElement: { classList: { add: () => {}, remove: () => {} } },
        },
        0,
      ],
      [
        {
          dropdownValue: 'testDiscipline_1',
          disciplineName: 'testDiscipline_2',
          dropdownElement: undefined,
        },
        1,
      ]
    )
    .it('resetSearchTextOnCloseDropdownDiscipline', (input, expectedCallTimes) => {
      // Set the input data
      component.isFitting = false;
      component.currentDiscipline = {
        id: input.discipline,
        name: input.disciplineName,
      };
      (component as any).dropdownContent = document.querySelector(util.dropdownContent);
      fixture.detectChanges();

      const disciplineDropdownMock = new DxSelectBoxTestDoubleComponent();
      disciplineDropdownMock.value = input.dropdownValue;
      disciplineDropdownMock.selectedItem = component.currentDiscipline;

      spyOn(component as any, 'removeMarginDropdown');
      spyOn(disciplineDropdownMock.instance, 'reset');
      spyOn(disciplineDropdownMock.instance, 'element').and.returnValue(input.dropdownElement);

      // Call method
      component.resetSearchTextOnCloseDropdown(disciplineDropdownMock, component.currentDiscipline);

      // Validate
      expect(disciplineDropdownMock.value).toEqual(component.currentDiscipline.id);
      expect(disciplineDropdownMock.selectedItem).toEqual(component.currentDiscipline);
      expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(expectedCallTimes);
    });

  using
    .cases(
      [
        {
          dropdownValue: 'testFitting_1',
          fittingName: 'testFitting_1',
          dropdownElement: { classList: { add: () => {}, remove: () => {} } },
        },
        0,
      ],
      [
        {
          dropdownValue: 'testFitting_1',
          fittingName: 'testFitting_1',
          dropdownElement: undefined,
        },
        1,
      ],
      [
        {
          dropdownValue: 'testFitting_1',
          fittingName: 'testFitting_2',
          dropdownElement: { classList: { add: () => {}, remove: () => {} } },
        },
        0,
      ],
      [
        {
          dropdownValue: 'testFitting_1',
          fittingName: 'testFitting_2',
          dropdownElement: undefined,
        },
        1,
      ]
    )
    .it('resetSearchTextOnCloseDropdownFitting', (input, expectedCallTimes) => {
      // Set the input data
      component.isFitting = true;
      component.currentFitting = {
        id: input.fittingName,
        name: input.fittingName,
      };
      (component as any).dropdownContent = document.querySelector(util.dropdownContent);
      fixture.detectChanges();

      const fittingDropdownMock = new DxSelectBoxTestDoubleComponent();
      fittingDropdownMock.value = input.dropdownValue;
      fittingDropdownMock.selectedItem = component.currentFitting;

      spyOn(component as any, 'removeMarginDropdown');
      spyOn(fittingDropdownMock.instance, 'reset');
      spyOn(fittingDropdownMock.instance, 'element').and.returnValue(input.dropdownElement);

      // Call method
      component.resetSearchTextOnCloseDropdown(fittingDropdownMock, component.currentFitting);

      // Validate
      expect(fittingDropdownMock.value).toEqual(component.currentFitting.id);
      expect(fittingDropdownMock.selectedItem).toEqual(component.currentFitting);
      expect((component as any).removeMarginDropdown).toHaveBeenCalledTimes(expectedCallTimes);
    });

  using
    .cases(
      [
        {
          event: { keyCode: keyCodes.Tab },
          component: { opened: false, field: () => fieldMock },
        },
        1,
      ],
      [
        {
          event: { keyCode: keyCodes.Tab },
          component: { opened: true, field: () => fieldMock },
        },
        0,
      ],
      [
        {
          event: { keyCode: 12 },
          component: { opened: false, field: () => fieldMock },
        },
        0,
      ]
    )
    .it('test if dropdown opens on key up', (event, expectedNumberOfCalls) => {
      spyOn(event.component.field(), 'click');
      component.openList(event);
      fixture.detectChanges();

      expect(event.component.field().click).toHaveBeenCalledTimes(expectedNumberOfCalls);
    });

  using
    .cases(
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              },
            },
          },
          element: 1,
          contains: false,
        },
        true,
      ],
      [
        {
          event: {
            opened: true,
            instance: {
              element: () => {
                return 1;
              },
            },
          },
          element: 0,
          contains: false,
        },
        false,
      ]
    )
    .it('testDisplayRedBorder', (input, expectedResult) => {
      component.currentElement = input.element;
      component.inputContains = input.contains;

      const result = (component as any).displayRedBorder(input.event);

      expect(result).toEqual(expectedResult);
    });
});
