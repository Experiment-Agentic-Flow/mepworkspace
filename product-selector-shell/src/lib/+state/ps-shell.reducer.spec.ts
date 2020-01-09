/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as PsShellReducer from './ps-shell.reducer';
import * as PSActions from './ps-shell.actions';
import { using } from 'jasmine-test-cases';
import { StateMocks } from './state.mocks';

describe('PSShell reducer', () => {
  describe('TrimbleId', () => {
    it('undefined trimbleId state', () => {
      const result = PsShellReducer.reducerTrimbleId(undefined, {} as any);
      expect(result).toEqual(PsShellReducer.initialTrimbleIdState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          PsShellReducer.initialTrimbleIdState.trimbleId
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({ selectedProduct: null }),
          ''
        ],
        [
          // selectedProduct
          PSActions.selectProduct({ selectedProduct: StateMocks.product }),
          StateMocks.product.id
        ]
      )
      .it('actions', (selectProductAction, expectedTrimbleId) => {
        const result = PsShellReducer.reducerTrimbleId(
          PsShellReducer.initialTrimbleIdState,
          selectProductAction
        );
        expect(result.trimbleId).toEqual(expectedTrimbleId);
      });
  });

  describe('Products', () => {
    const defaultExpectedProducts = {
      lastLoadedProducts:
        PsShellReducer.initialProductsState.lastLoadedProducts,
      selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
      error: PsShellReducer.initialProductsState.error,
      showProductListLoadingScreen: false
    };

    using
      .cases(
        [
          // unknown action
          {} as any,
          defaultExpectedProducts
        ],
        [
          // loadProductsSuccess with null products
          PSActions.loadProductsSuccess({
            lastLoadedProducts: null
          }),
          {
            ...defaultExpectedProducts,
            lastLoadedProducts: null
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            lastLoadedProducts: [StateMocks.product]
          }),
          {
            ...defaultExpectedProducts,
            lastLoadedProducts: [StateMocks.product]
          }
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({
            selectedProduct: null
          }),
          {
            ...defaultExpectedProducts,
            selectedProduct: null
          }
        ],
        [
          // hide ProductList loading screen
          PSActions.showHideProductListLoadingScreen({
            showProductListLoadingScreen: false
          }),
          defaultExpectedProducts
        ],
        [
          // show ProductList loading screen
          PSActions.showHideProductListLoadingScreen({
            showProductListLoadingScreen: true
          }),
          {
            ...defaultExpectedProducts,
            showProductListLoadingScreen: true
          }
        ]
      )
      .it('actions', (productsAction, expectedProducts) => {
        const result = PsShellReducer.reducerProducts(
          PsShellReducer.initialProductsState,
          productsAction
        );
        expect(result).toEqual(expectedProducts);
      });
  });

  describe('Error', () => {
    using
      .cases([
        // displayError - the only action, was put in cases like all the other feature states have
        PSActions.displayError({ newError: StateMocks.errorValue }),
        { error: StateMocks.errorValue }
      ])
      .it('actions', (errorsAction, expectedErrors) => {
        const result = PsShellReducer.reducerErrors(
          PsShellReducer.initialErrorState,
          errorsAction
        );
        expect(result).toEqual(expectedErrors);
      });
  });

  describe('Filters', () => {
    const defaultExpectedProducts = {
      manufacturers: PsShellReducer.initialFiltersState.manufacturers,
      categories: PsShellReducer.initialFiltersState.categories,
      diameters: PsShellReducer.initialFiltersState.diameters,
      suggestions: PsShellReducer.initialFiltersState.suggestions,
      selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
      selectedManufacturers:
        PsShellReducer.initialFiltersState.selectedManufacturers,
      selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
      searchedWord: PsShellReducer.initialFiltersState.searchedWord,
      error: PsShellReducer.initialFiltersState.error,
      showCategoriesLoadingScreen: false,
      showManufacturersLoadingScreen: false,
      showDiametersLoadingScreen: false
    };

    using
      .cases(
        [
          // unknown action
          {} as any,
          defaultExpectedProducts
        ],
        [
          // loadProductsSuccess with null manufacturer
          PSActions.loadManufacturersSuccess({ manufacturers: null }),
          defaultExpectedProducts
        ],
        [
          // loadProductsSuccess
          PSActions.loadManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          }),
          {
            ...defaultExpectedProducts,
            manufacturers: [StateMocks.manufacturer]
          }
        ],
        [
          // loadCategoriesSuccess with null categories
          PSActions.loadCategoriesSuccess({ categories: null }),
          defaultExpectedProducts
        ],
        [
          // loadCategoriesSuccess
          PSActions.loadCategoriesSuccess({
            categories: StateMocks.categories
          }),
          {
            ...defaultExpectedProducts,
            categories: StateMocks.categories
          }
        ],
        [
          // loadDiametersSuccess with null diameters
          PSActions.loadDiametersSuccess({ diameters: null }),
          defaultExpectedProducts
        ],
        [
          // loadDiametersSuccess
          PSActions.loadDiametersSuccess({ diameters: StateMocks.diameters }),
          {
            ...defaultExpectedProducts,
            diameters: StateMocks.diameters
          }
        ],
        [
          // loadSuggestionsSuccess with null suggestions
          PSActions.loadSuggestionsSuccess({ suggestions: null }),
          defaultExpectedProducts
        ],
        [
          // loadSuggestionsSuccess
          PSActions.loadSuggestionsSuccess({
            suggestions: StateMocks.suggestions
          }),
          {
            ...defaultExpectedProducts,
            suggestions: StateMocks.suggestions
          }
        ],
        [
          // changeCategory with null newcategory
          PSActions.changeCategory({ newCategory: null }),
          {
            ...defaultExpectedProducts,
            selectedCategory: null
          }
        ],
        [
          // changeCategory
          PSActions.changeCategory({ newCategory: StateMocks.categories[0] }),
          {
            ...defaultExpectedProducts,
            selectedCategory: StateMocks.categories[0]
          }
        ],
        [
          // changeManufacturers with null newManufacturers
          PSActions.changeManufacturers({ newManufacturers: null }),
          {
            ...defaultExpectedProducts,
            selectedManufacturers: null
          }
        ],
        [
          // changeManufacturers
          PSActions.changeManufacturers({
            newManufacturers: StateMocks.selectedManufacturers
          }),
          {
            ...defaultExpectedProducts,
            selectedManufacturers: StateMocks.selectedManufacturers
          }
        ],
        [
          // changeDiameter with null diameter
          PSActions.changeDiameter({ newDiameter: null }),
          {
            ...defaultExpectedProducts,
            selectedDiameter: null
          }
        ],
        [
          // changeDiameter
          PSActions.changeDiameter({
            newDiameter: StateMocks.diameters[0].sortingValue
          }),
          {
            ...defaultExpectedProducts,
            selectedDiameter: StateMocks.diameters[0].sortingValue
          }
        ],
        [
          // changeTextSearch with null newSearchedWord
          PSActions.changeTextSearch({ newSearchedWord: null }),
          {
            ...defaultExpectedProducts,
            searchedWord: null
          }
        ],
        [
          // changeTextSearch
          PSActions.changeTextSearch({
            newSearchedWord: StateMocks.searchedWord
          }),
          {
            ...defaultExpectedProducts,
            searchedWord: StateMocks.searchedWord
          }
        ],
        [
          // hideCategoriesLoading
          PSActions.showHideCategoriesLoadingScreen({
            showCategoriesLoadingScreen: false
          }),
          defaultExpectedProducts
        ],
        [
          // showCategoriesLoading
          PSActions.showHideCategoriesLoadingScreen({
            showCategoriesLoadingScreen: true
          }),
          {
            ...defaultExpectedProducts,
            showCategoriesLoadingScreen: true
          }
        ],
        [
          // hideManufacturersLoading
          PSActions.showHideManufacturersLoadingScreen({
            showManufacturersLoadingScreen: false
          }),
          defaultExpectedProducts
        ],
        [
          // showManufacturersLoading
          PSActions.showHideManufacturersLoadingScreen({
            showManufacturersLoadingScreen: true
          }),
          {
            ...defaultExpectedProducts,
            showManufacturersLoadingScreen: true
          }
        ],
        [
          // hideDiametersLoading
          PSActions.showHideDiametersLoadingScreen({
            showDiametersLoadingScreen: false
          }),
          defaultExpectedProducts
        ],
        [
          // showDiametersLoading
          PSActions.showHideDiametersLoadingScreen({
            showDiametersLoadingScreen: true
          }),
          {
            ...defaultExpectedProducts,
            showDiametersLoadingScreen: true
          }
        ],
        [
          // setDisablePropertyOnDiametersSuccess
          PSActions.setDisablePropertyOnDiametersSuccess({
            diameters: StateMocks.diameters
          }),
          {
            ...defaultExpectedProducts,
            diameters: StateMocks.diameters
          }
        ],
        [
          // setDisablePropertyOnDiametersSuccess with null diameters
          PSActions.setDisablePropertyOnDiametersSuccess({ diameters: null }),
          {
            ...defaultExpectedProducts,
            diameters: []
          }
        ],
        [
          // setDisablePropertyOnManufacturersSuccess
          PSActions.setDisablePropertyOnManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          }),
          {
            ...defaultExpectedProducts,
            manufacturers: [StateMocks.manufacturer]
          }
        ],
        [
          // setDisablePropertyOnManufacturersSuccess with null manufacturers
          PSActions.setDisablePropertyOnManufacturersSuccess({
            manufacturers: null
          }),
          {
            ...defaultExpectedProducts,
            manufacturers: []
          }
        ]
      )
      .it('actions', (productsAction, expectedProducts) => {
        const result = PsShellReducer.reducerFilters(
          PsShellReducer.initialFiltersState,
          productsAction
        );
        expect(result).toEqual(expectedProducts);
      });

    it('getTrimbleId()', () => {
      const result = PsShellReducer.getTrimbleId(StateMocks.storeState);
      expect(result).toEqual(StateMocks.storeState.TrimbleId.trimbleId);
    });

    it('getCategories()', () => {
      const results = PsShellReducer.getCategories(StateMocks.storeState);

      expect(results).toEqual(StateMocks.storeState.Filters.categories);
    });

    it('getManufacturers', () => {
      const results = PsShellReducer.getManufacturers(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.manufacturers);
    });

    it('getFilters', () => {
      const results = PsShellReducer.getFilters(StateMocks.storeState);
      expect(results.selectedCategory).toEqual(
        StateMocks.storeState.Filters.selectedCategory
      );
      expect(results.selectedDiameter).toEqual(
        StateMocks.storeState.Filters.selectedDiameter
      );
      expect(results.selectedManufacturers).toEqual(
        StateMocks.storeState.Filters.selectedManufacturers
      );
      expect(results.searchedWord).toEqual(
        StateMocks.storeState.Filters.searchedWord
      );
      expect(results.categories).toEqual(
        StateMocks.storeState.Filters.categories
      );
    });

    it('getDiameters()', () => {
      const results = PsShellReducer.getDiameters(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.diameters);
    });

    it('getSuggestions()', () => {
      const results = PsShellReducer.getSuggestions(StateMocks.storeState);

      expect(results).toEqual(StateMocks.storeState.Filters.suggestions);
    });
    it('getProducts()', () => {
      const results = PsShellReducer.getProducts(StateMocks.storeState);
      expect(results).toEqual(
        StateMocks.storeState.Products.lastLoadedProducts
      );
    });
    it('getSelectedProduct()', () => {
      const results = PsShellReducer.getSelectedProduct(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.selectedProduct);
    });
  });
});
