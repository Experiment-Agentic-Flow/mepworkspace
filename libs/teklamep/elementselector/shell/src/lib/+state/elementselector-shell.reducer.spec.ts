/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as ESActions from './elementselector-shell.actions';
import { using } from 'jasmine-test-cases';
import {
  reducerError,
  initialErrorState,
  reducerFilters,
  initialFiltersState,
  reducerTreeView,
  initialTreeViewState,
  reducerSelectableProperties,
  initialSelectablePropertiesState,
  reducerTrimbleId,
  initialTrimbleIdState,
  getError,
  getSelectablePropertiesList,
  getTreeViewManufacturers,
  getCurrentFitting,
  getTrimbleId,
  getTreeViewLoadingScreen,
  getSelectablePropertiesLoadingScreen,
  getFittings,
  getFiltersDisabledStatus,
  initialEditComponentState,
  reducerEditComponent,
  reducerCommonProperties,
  reducerSelectedItem,
  initialSelectedItemState,
  getSelectedManufacturer,
  getSelectedProductline,
  getSelectedProperties,
  initialCommonPropertiesState,
} from './elementselector-shell.reducer';
import { MeasureUnit, SelectableProperties } from '@hcworkspace/teklamep/elementselector/util';
import { Property } from '@hcworkspace/teklamep/shared/content-service';

describe('ESShell Reducer', () => {
  const empty = '';
  const newValue = 'test_value';
  const newShapeValue = { id: 'Round', name: 'Round' };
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

  const storeState = {
    error: {
      error: newValue,
    },
    treeView: {
      manufacturers: testManufacturers,
      noContent: noDataWarning,
      showTreeViewLoading: false,
    },
    selectableProperties: {
      selectablePropertiesContent: testSelectablePropContent,
      selectablePropertiesHeader: testSelectablePropHeader,
      components: [],
      showSelectablePropertiesLoading: false,
      noContent: false,
    },
    filters: {
      discipline: 'test_discipline',
      availableDisciplines: [
        {
          id: 'test_discipline',
          name: 'test_discipline',
        },
      ],
      shape: {
        id: 'test_shape',
        name: 'test_shape',
      },
      availableShapes: [
        {
          id: 'test_shape',
          name: 'test_shape',
        },
      ],
      fitting: 'test_fitting',
      selectedProductLine: 'test_selectedProductLine',
      fittingsMap: new Map<string, Property[]>([['test-fitting', []]]),
      areFiltersDisabled: false,
    },
    trimbleId: {
      trimbleId: 'test_trimbleId',
    },
    editComponent: {
      editComponent: undefined,
      isComponentLoading: true,
    },
    commonProperties: { commonProperties: {} },
    selectedItem: {
      manufacturerName: 'test_manufacturerName',
      productLineName: 'test_productLineName',
      properties: [],
    },
  };

  describe('EditComponent', () => {
    it('undefined error state', () => {
      const result = reducerEditComponent(undefined, {} as any);
      expect(result).toEqual(initialEditComponentState);
    });

    using
      .cases(
        [{} as any, initialEditComponentState.editComponent, true],
        [
          ESActions.loadToBeEditedComponentSuccess({
            editComponent: newValue,
          }),
          newValue,
          false,
        ],
        [
          ESActions.loadToBeEditedComponentFail({
            errorObject: newValue,
            errorType: newValue,
          }),
          null,
          false,
        ]
      )
      .it('actions', (action, expectedEditComponent, expectedLoadingState) => {
        const result = reducerEditComponent(initialEditComponentState, action);
        expect(result.editComponent).toBe(expectedEditComponent);
        expect(result.isComponentLoading).toBe(expectedLoadingState);
      });
  });

  describe('CommonProperties', () => {
    it('undefined error state', () => {
      const result = reducerCommonProperties(undefined, {} as any);
      expect(result).toEqual(initialCommonPropertiesState);
    });

    using
      .cases(
        [{} as any, initialCommonPropertiesState.commonProperties],
        [
          ESActions.loadCommonProperties({
            commonProperties: { manufacturerName: 'test' },
          }),
          { manufacturerName: 'test' },
        ]
      )
      .it('actions', (action, expectedCommonProperties) => {
        const result = reducerCommonProperties(initialCommonPropertiesState, action);
        expect(result.commonProperties).toEqual(expectedCommonProperties);
      });
  });

  describe('Error', () => {
    it('undefined error state', () => {
      const result = reducerError(undefined, {} as any);
      expect(result).toEqual(initialErrorState);
    });

    using
      .cases(
        [
          // unknown
          {} as any,
          initialErrorState.error,
          initialErrorState.warning,
        ],
        [
          // display error
          ESActions.displayError({
            newError: newValue,
          }),
          newValue,
          initialErrorState.warning,
        ],
        [
          // display warning
          ESActions.displayWarning({
            newWarning: { name: newValue, type: newValue },
          }),
          initialErrorState.error,
          { name: newValue, type: newValue },
        ]
      )
      .it('actions', (action, expectedError, expectedWarning) => {
        const result = reducerError(initialErrorState, action);
        expect(result.error).toEqual(expectedError);
        expect(result.warning).toEqual(expectedWarning);
      });
  });

  describe('Filters', () => {
    it('undefined filter state', () => {
      const result = reducerFilters(undefined, {} as any);
      expect(result).toEqual(initialFiltersState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new discipline undefined
          ESActions.changeDiscipline({
            newDiscipline: undefined,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new discipline empty
          ESActions.changeDiscipline({
            newDiscipline: empty,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new discipline valid
          ESActions.changeDiscipline({
            newDiscipline: newValue,
          }),
          newValue,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new shape undefined
          ESActions.changeShape({
            newShape: undefined,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new shape empty
          ESActions.changeShape({
            newShape: null,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new shape valid
          ESActions.changeShape({
            newShape: newShapeValue,
          }),
          initialFiltersState.discipline,
          newShapeValue,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new fitting undefined
          ESActions.changeFitting({
            newFitting: undefined,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new fitting empty
          ESActions.changeFitting({
            newFitting: empty,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new fitting valid
          ESActions.changeFitting({
            newFitting: newValue,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          newValue,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new product line undefined
          ESActions.changeProductLine({
            newSelectedProductLine: undefined,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new product line empty
          ESActions.changeProductLine({
            newSelectedProductLine: empty,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new product line valid
          ESActions.changeProductLine({
            newSelectedProductLine: newValue,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          newValue,
          initialFiltersState.fittingsMap,
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // initialize filter fitting
          ESActions.loadFittingsSuccess({
            fittingsMap: new Map<string, Property[]>([['Pipe', []]]),
            newFitting: 'Pipe',
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          'Pipe',
          initialFiltersState.selectedProductLine,
          new Map<string, Property[]>([['Pipe', []]]),
          initialFiltersState.areFiltersDisabled,
        ],
        [
          // new filters disabled state
          ESActions.changeFiltersDisabledStatus({
            newValue: true,
          }),
          initialFiltersState.discipline,
          initialFiltersState.shape,
          initialFiltersState.fitting,
          initialFiltersState.selectedProductLine,
          initialFiltersState.fittingsMap,
          true,
        ]
      )
      .it(
        'actions',
        (
          action,
          expectedDiscipline,
          expectedShape,
          expectedFitting,
          expectedProductLine,
          expectedFittingList,
          expectedFiltersDisabledStatus
        ) => {
          const result = reducerFilters(initialFiltersState, action);

          expect(result.discipline).toEqual(expectedDiscipline);
          expect(result.shape).toEqual(expectedShape);
          expect(result.fitting).toEqual(expectedFitting);
          expect(result.selectedProductLine).toEqual(expectedProductLine);
          expect(result.fittingsMap).toEqual(expectedFittingList);
          expect(result.areFiltersDisabled).toEqual(expectedFiltersDisabledStatus);
        }
      );
  });

  describe('Tree view', () => {
    it('undefined tree view state', () => {
      const result = reducerTreeView(undefined, {} as any);
      expect(result).toEqual(initialTreeViewState);
    });

    using
      .cases(
        [
          // unknown
          {} as any,
          initialTreeViewState.manufacturers,
        ],
        [
          // undefined manufacturer
          ESActions.loadManufacturersSuccess({
            manufacturers: undefined,
            noContent: undefined,
          }),
          undefined,
        ],
        [
          // load manufacturer succedded
          ESActions.loadManufacturersSuccess({
            manufacturers: testManufacturers,
            noContent: false,
          }),
          testManufacturers,
        ],
        [
          // load fail
          ESActions.displayError({
            newError: newValue,
          }),
          initialTreeViewState.manufacturers,
        ],
        [
          ESActions.showTreeViewLoadingScreen({
            showTreeViewLoading: false,
            manufacturers: testManufacturers,
            noContent: false,
          }),
          testManufacturers,
        ],
        [
          ESActions.showTreeViewLoadingScreen({
            showTreeViewLoading: true,
            manufacturers: [],
            noContent: true,
          }),
          initialTreeViewState.manufacturers,
        ]
      )
      .it('actions', (action, expectedManufacturers) => {
        const result = reducerTreeView(initialTreeViewState, action);

        expect(result.manufacturers).toEqual(expectedManufacturers);
      });
  });

  describe('Selectable properties', () => {
    it('undefined selectable properties state', () => {
      const result = reducerSelectableProperties(undefined, {} as any);
      expect(result).toEqual(initialSelectablePropertiesState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          initialSelectablePropertiesState.selectablePropertiesContent,
          initialSelectablePropertiesState.selectablePropertiesHeader,
        ],
        [
          // load selectable properties
          ESActions.loadSelectablePropertiesContentSuccess({
            selectablePropertiesContent: testSelectablePropContent,
            components: [],
            noContent: noDataWarning,
          }),
          testSelectablePropContent,
          initialSelectablePropertiesState.selectablePropertiesHeader,
        ],
        [
          // load selectable properties
          ESActions.loadSelectablePropertiesHeaderSuccess({
            selectablePropertiesHeader: testSelectablePropHeader,
          }),
          initialSelectablePropertiesState.selectablePropertiesContent,
          testSelectablePropHeader,
        ],
        [
          // load selectable properties
          ESActions.foundTrimbleId({
            trimbleId: newValue,
          }),
          initialSelectablePropertiesState.selectablePropertiesContent,
          initialSelectablePropertiesState.selectablePropertiesHeader,
        ],
        [
          ESActions.showSelectablePropertiesLoadingScreen({
            showSelectablePropertiesLoading: false,
          }),
          initialSelectablePropertiesState.showSelectablePropertiesLoading,
          initialSelectablePropertiesState.selectablePropertiesHeader,
        ],
        [
          ESActions.showSelectablePropertiesLoadingScreen({
            showSelectablePropertiesLoading: true,
          }),
          initialSelectablePropertiesState.showSelectablePropertiesLoading,
          initialSelectablePropertiesState.selectablePropertiesHeader,
        ]
      )
      .it('actions', (action, expectedPropContent, expectedPropHeader) => {
        const result = reducerSelectableProperties(initialSelectablePropertiesState, action);

        expect(result.selectablePropertiesContent.length).toBe(expectedPropContent.length);
        expect(result.selectablePropertiesHeader).toEqual(expectedPropHeader);
      });
  });

  describe('Trimble ID', () => {
    it('undefined trimble id state', () => {
      const result = reducerTrimbleId(undefined, {} as any);
      expect(result).toEqual(initialTrimbleIdState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          initialTrimbleIdState.trimbleId,
        ],
        [
          // found trimble id
          ESActions.foundTrimbleId({
            trimbleId: newValue,
          }),
          newValue,
        ]
      )
      .it('actions', (action, expectedTrimbleId) => {
        const result = reducerTrimbleId(initialTrimbleIdState, action);
        expect(result.trimbleId).toBe(expectedTrimbleId);
      });
  });

  describe('SelectedItem', () => {
    it('undefined selected item state', () => {
      const result = reducerSelectedItem(undefined, {} as any);
      expect(result).toEqual(initialSelectedItemState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          initialSelectedItemState,
        ],
        [
          ESActions.changeSelectedItemManufacturer({ manufacturer: newValue }),
          { ...initialSelectedItemState, manufacturerName: newValue },
        ],
        [
          ESActions.changeSelectedItemProductLine({ productLine: newValue }),
          { ...initialSelectedItemState, productLineName: newValue },
        ],
        [
          ESActions.changeSelectedItemProperties({
            item: { property: newValue, selectedValue: null },
          }),
          {
            ...initialSelectedItemState,
            properties: [{ property: newValue, selectedValue: null }],
          },
        ]
      )
      .it('actions', (action, expectedSelectedItem) => {
        const aux = reducerSelectedItem(initialSelectedItemState, action);
        const result = reducerSelectedItem(aux, action);
        expect(result).toEqual(expectedSelectedItem);
      });
  });

  describe('Selectors', () => {
    it('getError()', () => {
      const results = getError(storeState);
      expect(results).toBe(storeState.error.error);
    });

    it('getSelectablePropertiesList()', () => {
      const results = getSelectablePropertiesList(storeState);

      expect(results.selectablePropertiesContent).toBe(storeState.selectableProperties.selectablePropertiesContent);
      expect(results.selectablePropertiesHeader).toBe(storeState.selectableProperties.selectablePropertiesHeader);
      expect(results.components).toBe(storeState.selectableProperties.components);
    });

    it('getManufacturersAndPls()', () => {
      const results = getTreeViewManufacturers(storeState);
      expect(results.manufacturers).toBe(storeState.treeView.manufacturers);
      expect(results.noContent).toBe(storeState.treeView.noContent);
    });

    it('getCurrentFitting()', () => {
      const results = getCurrentFitting(storeState);

      expect(results.fitting).toBe(storeState.filters.fitting);
      expect(results.productline).toBe(storeState.filters.selectedProductLine);
    });

    it('getFittings()', () => {
      const results = getFittings(storeState);

      expect(results.fitting).toBe(storeState.filters.fitting);
      expect(results.fittingsMap).toBe(storeState.filters.fittingsMap);
    });

    it('getFiltersDisabledStatus', () => {
      const results = getFiltersDisabledStatus(storeState);
      expect(results.areFiltersDisabled).toBe(storeState.filters.areFiltersDisabled);
    });

    it('getTreeViewLoading', () => {
      const results = getTreeViewLoadingScreen(storeState);
      expect(results).toBe(storeState.treeView.showTreeViewLoading);
    });

    it('getSelectablePropertiesLoading', () => {
      const results = getSelectablePropertiesLoadingScreen(storeState);
      expect(results).toBe(storeState.selectableProperties.showSelectablePropertiesLoading);
    });

    it('getTrimbleId()', () => {
      const results = getTrimbleId(storeState);
      expect(results).toBe(storeState.trimbleId.trimbleId);
    });

    it('getSelectedManufacturer', () => {
      const results = getSelectedManufacturer(storeState);
      expect(results).toBe(storeState.selectedItem.manufacturerName);
    });

    it('getSelectedProductLine', () => {
      const results = getSelectedProductline(storeState);
      expect(results).toBe(storeState.selectedItem.productLineName);
    });

    it('getSelectedProperties', () => {
      const results = getSelectedProperties(storeState);
      expect(results).toBe(storeState.selectedItem.properties);
    });
  });
});
