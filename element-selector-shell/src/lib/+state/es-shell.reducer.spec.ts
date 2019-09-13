/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

// import * as ESActions from './es-shell.actions';
// import { using } from 'jasmine-test-cases';
// import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
// import {
//   reducerError,
//   initialErrorState,
//   reducerFilters,
//   initialFiltersState,
//   reducerTreeView,
//   initialTreeViewState,
//   reducerSelectableProperties,
//   initialSelectablePropertiesState,
//   reducerTrimbleId,
//   initialTrimbleIdState,
//   getError,
//   getSelectablePropertiesList,
//   getManufacturers,
//   getCurrentFitting,
//   getTrimbleId,
//   getTreeViewLoadingScreen,
//   getSelectablePropertiesLoadingScreen
// } from './es-shell.reducer';
// import {
//   MeasureUnit,
//   SelectableProperties
// } from '@contentselectorworkspacenew/es/util';

// describe('ESShell Reducer', () => {
//   const empty = '';
//   const newValue = 'test_value';
//   const noDataWarning = false;

//   const testManufacturers = [
//     { id: 'test_id', name: 'test_name', productLineList: [] }
//   ];

//   const testSelectablePropContent: SelectableProperties = {
//     type: [
//       {
//         displayValue: 'displayValue_Type',
//         value: 'value_Type',
//         measureUnit: MeasureUnit.none,
//         sortingValue: 'sortingValue_Type',
//         disabled: false,
//         softSelected: false
//       }
//     ],
//     d1: [
//       {
//         displayValue: 'displayValue_D1',
//         value: 'value_D1',
//         measureUnit: MeasureUnit.DN,
//         sortingValue: 'sortingValue_D1',
//         disabled: false,
//         softSelected: false
//       }
//     ]
//   };

//   const testSelectablePropHeader: Property[] = [
//     {
//       propertyName: 'propertyName_1',
//       sortingPropertyName: 'sortingPropertyName_1',
//       translationKey: 'translationKey_1'
//     },
//     {
//       propertyName: 'propertyName_2',
//       sortingPropertyName: 'sortingPropertyName_2',
//       translationKey: 'translationKey_2'
//     }
//   ];

//   const storeState = {
//     TreeView: {
//       manufacturers: testManufacturers,
//       error: newValue,
//       noContent: noDataWarning,
//       showTreeViewLoading: false
//     },
//     SelectableProperties: {
//       selectablePropertiesContent: testSelectablePropContent,
//       selectablePropertiesHeader: testSelectablePropHeader,
//       components: [],
//       showSelectablePropertiesLoading: false
//     },
//     Filters: {
//       discipline: 'test_discipline',
//       fitting: 'test_fitting',
//       selectedProductLine: 'test_selectedProductLine'
//     },
//     TrimbleId: {
//       trimbleId: 'test_trimbleId'
//     }
//   };

//   beforeEach(() => {
//     jasmine.DEFAULT_TIMEOUT_INTERVAL = 800000;
//   });

//   afterEach(() => {});

//   // describe('Error', () => {
//   //   it('undefined error state', () => {
//   //     const result = reducerError(undefined, {} as any);
//   //     expect(result).toEqual(initialErrorState);
//   //   });

//   //   using
//   //     .cases(
//   //       [
//   //         // unknown
//   //         {} as any,
//   //         initialErrorState.error
//   //       ],
//   //       [
//   //         // load fail
//   //         ESActions.LoadFail({
//   //           newError: newValue
//   //         }),
//   //         newValue
//   //       ]
//   //     )
//   //     .it('actions', (action, expectedError) => {
//   //       const result = reducerError(initialErrorState, action);
//   //       expect(result.error).toEqual(expectedError);
//   //     });
//   // });

//   // describe('Filters', () => {
//   //   it('undefined filter state', () => {
//   //     const result = reducerFilters(undefined, {} as any);
//   //     expect(result).toEqual(initialFiltersState);
//   //   });

//   //   using
//   //     .cases(
//   //       [
//   //         // unknown action
//   //         {} as any,
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new discipline undefined
//   //         ESActions.changeDiscipline({
//   //           newDiscipline: undefined
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new discipline empty
//   //         ESActions.changeDiscipline({
//   //           newDiscipline: empty
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new discipline valid
//   //         ESActions.changeDiscipline({
//   //           newDiscipline: newValue
//   //         }),
//   //         newValue,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new fitting undefined
//   //         ESActions.changeFitting({
//   //           newFitting: undefined
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new fitting empty
//   //         ESActions.changeFitting({
//   //           newFitting: empty
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new fitting valid
//   //         ESActions.changeFitting({
//   //           newFitting: newValue
//   //         }),
//   //         initialFiltersState.discipline,
//   //         newValue,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new product line undefined
//   //         ESActions.changeProductLine({
//   //           newSelectedProductLine: undefined
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new product line empty
//   //         ESActions.changeProductLine({
//   //           newSelectedProductLine: empty
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ],
//   //       [
//   //         // new product line valid
//   //         ESActions.changeProductLine({
//   //           newSelectedProductLine: newValue
//   //         }),
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         newValue
//   //       ],
//   //       [
//   //         // initiaize tree view
//   //         ESActions.InitiliazeTreeView,
//   //         initialFiltersState.discipline,
//   //         initialFiltersState.fitting,
//   //         initialFiltersState.selectedProductLine
//   //       ]
//   //     )
//   //     .it(
//   //       'actions',
//   //       (action, expectedDiscipline, expectedFitting, expectedProductLine) => {
//   //         const result = reducerFilters(initialFiltersState, action);

//   //         expect(result.discipline).toEqual(expectedDiscipline);
//   //         expect(result.fitting).toEqual(expectedFitting);
//   //         expect(result.selectedProductLine).toEqual(expectedProductLine);
//   //       }
//   //     );
//   // });

//   // describe('Tree view', () => {
//   //   it('undefined tree view state', () => {
//   //     const result = reducerTreeView(undefined, {} as any);
//   //     expect(result).toEqual(initialTreeViewState);
//   //   });

//   //   using
//   //     .cases(
//   //       [
//   //         // unknown
//   //         {} as any,
//   //         initialTreeViewState.manufacturers,
//   //         initialTreeViewState.error,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ],
//   //       [
//   //         // undefined manufacturer
//   //         ESActions.loadManufacturersSuccess({
//   //           manufacturers: undefined,
//   //           noContent: undefined
//   //         }),
//   //         initialTreeViewState.manufacturers,
//   //         initialTreeViewState.error,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ],
//   //       [
//   //         // load manufacturer succedded
//   //         ESActions.loadManufacturersSuccess({
//   //           manufacturers: testManufacturers,
//   //           noContent: false
//   //         }),
//   //         testManufacturers,
//   //         initialTreeViewState.error,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ],
//   //       [
//   //         // load fail
//   //         ESActions.LoadFail({
//   //           newError: newValue
//   //         }),
//   //         initialTreeViewState.manufacturers,
//   //         newValue,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ],
//   //       [
//   //         ESActions.showTreeViewLoadingScreen({
//   //           showTreeViewLoading: false
//   //         }),
//   //         initialTreeViewState.manufacturers,
//   //         initialTreeViewState.error,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ],
//   //       [
//   //         ESActions.showTreeViewLoadingScreen({
//   //           showTreeViewLoading: true
//   //         }),
//   //         initialTreeViewState.manufacturers,
//   //         initialTreeViewState.error,
//   //         initialTreeViewState.noContent,
//   //         initialTreeViewState.showTreeViewLoading
//   //       ]
//   //     )
//   //     .it('actions', (action, expectedManufacturers, expectedError) => {
//   //       const result = reducerTreeView(initialTreeViewState, action);

//   //       expect(result.manufacturers).toEqual(expectedManufacturers);
//   //       expect(result.error).toEqual(expectedError);
//   //     });
//   // });

//   // describe('Selectable properties', () => {
//   //   it('undefined selectable properties state', () => {
//   //     const result = reducerSelectableProperties(undefined, {} as any);
//   //     expect(result).toEqual(initialSelectablePropertiesState);
//   //   });

//   //   using
//   //     .cases(
//   //       [
//   //         // unknown action
//   //         {} as any,
//   //         initialSelectablePropertiesState.selectablePropertiesContent,
//   //         initialSelectablePropertiesState.selectablePropertiesHeader
//   //       ],
//   //       [
//   //         // load selectable properties
//   //         ESActions.loadSelectablePropertiesContentSuccess({
//   //           selectablePropertiesContent: testSelectablePropContent,
//   //           components: [],
//   //           noContent: noDataWarning
//   //         }),
//   //         testSelectablePropContent,
//   //         initialSelectablePropertiesState.selectablePropertiesHeader
//   //       ],
//   //       [
//   //         // load selectable properties
//   //         ESActions.loadSelectablePropertiesHeaderSuccess({
//   //           selectablePropertiesHeader: testSelectablePropHeader
//   //         }),
//   //         initialSelectablePropertiesState.selectablePropertiesContent,
//   //         testSelectablePropHeader
//   //       ],
//   //       [
//   //         // load selectable properties
//   //         ESActions.foundTrimbleId({
//   //           trimbleId: newValue
//   //         }),
//   //         initialSelectablePropertiesState.selectablePropertiesContent,
//   //         initialSelectablePropertiesState.selectablePropertiesHeader
//   //       ],
//   //       [
//   //         ESActions.showSelectablePropertiesLoadingScreen({
//   //           showSelectablePropertiesLoading: false
//   //         }),
//   //         initialSelectablePropertiesState.showSelectablePropertiesLoading,
//   //         initialSelectablePropertiesState.selectablePropertiesHeader
//   //       ],
//   //       [
//   //         ESActions.showSelectablePropertiesLoadingScreen({
//   //           showSelectablePropertiesLoading: true
//   //         }),
//   //         initialSelectablePropertiesState.showSelectablePropertiesLoading,
//   //         initialSelectablePropertiesState.selectablePropertiesHeader
//   //       ]
//   //     )
//   //     .it('actions', (action, expectedPropContent, expectedPropHeader) => {
//   //       const result = reducerSelectableProperties(
//   //         initialSelectablePropertiesState,
//   //         action
//   //       );

//   //       expect(result.selectablePropertiesContent.length).toBe(
//   //         expectedPropContent.length
//   //       );
//   //       expect(result.selectablePropertiesHeader).toEqual(expectedPropHeader);
//   //     });
//   // });

//   // describe('Trimble ID', () => {
//   //   it('undefined trimble id state', () => {
//   //     const result = reducerTrimbleId(undefined, {} as any);
//   //     expect(result).toEqual(initialTrimbleIdState);
//   //   });

//   //   using
//   //     .cases(
//   //       [
//   //         // unknown action
//   //         {} as any,
//   //         initialTrimbleIdState.trimbleId
//   //       ],
//   //       [
//   //         // found trimble id
//   //         ESActions.foundTrimbleId({
//   //           trimbleId: newValue
//   //         }),
//   //         newValue
//   //       ]
//   //     )
//   //     .it('actions', (action, expectedTrimbleId) => {
//   //       const result = reducerTrimbleId(initialTrimbleIdState, action);
//   //       expect(result.trimbleId).toBe(expectedTrimbleId);
//   //     });
//   // });

//   // describe('Selectors', () => {
//   //   it('getError()', () => {
//   //     const results = getError(storeState);
//   //     expect(results).toBe(storeState.TreeView.error);
//   //   });

//   //   it('getSelectablePropertiesList()', () => {
//   //     const results = getSelectablePropertiesList(storeState);

//   //     expect(results.selectablePropertiesContent).toBe(
//   //       storeState.SelectableProperties.selectablePropertiesContent
//   //     );
//   //     expect(results.selectablePropertiesHeader).toBe(
//   //       storeState.SelectableProperties.selectablePropertiesHeader
//   //     );
//   //     expect(results.components).toBe(
//   //       storeState.SelectableProperties.components
//   //     );
//   //   });

//   //   it('getManufacturersAndPls()', () => {
//   //     const results = getManufacturers(storeState);
//   //     expect(results.manufacturers).toBe(storeState.TreeView.manufacturers);
//   //     expect(results.noContent).toBe(storeState.TreeView.noContent);
//   //   });

//   //   it('getCurrentFitting()', () => {
//   //     const results = getCurrentFitting(storeState);

//   //     expect(results.fitting).toBe(storeState.Filters.fitting);
//   //     expect(results.productline).toBe(storeState.Filters.selectedProductLine);
//   //   });

//   //   it('getTreeViewLoading', () => {
//   //     const results = getTreeViewLoadingScreen(storeState);
//   //     expect(results).toBe(storeState.TreeView.showTreeViewLoading);
//   //   });

//   //   it('getSelectablePropertiesLoading', () => {
//   //     const results = getSelectablePropertiesLoadingScreen(storeState);
//   //     expect(results).toBe(
//   //       storeState.SelectableProperties.showSelectablePropertiesLoading
//   //     );
//   //   });

//   //   it('getTrimbleId()', () => {
//   //     const results = getTrimbleId(storeState);
//   //     expect(results).toBe(storeState.TrimbleId.trimbleId);
//   //   });
//   // });
// });
