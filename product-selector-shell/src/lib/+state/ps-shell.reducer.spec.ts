/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  reducerTrimbleId,
  initialTrimbleIdState,
  reducerProducts,
  initialProductsState,
  initialFiltersState,
  reducerFilters,
  getTrimbleId,
  getCategories,
  getManufacturers,
  getFilters,
  getDiameters,
  getSuggestions,
  getProducts,
  getSelectedProduct,
  getFiltersError,
  getProductsError
} from './ps-shell.reducer';
import * as PSActions from './ps-shell.actions';
import { using } from 'jasmine-test-cases';
import { StateMocks } from './state.mocks';

describe('PSShell reducer', () => {
  beforeEach(() => {
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 800000;
  });

  afterEach(() => {});

  describe('TrimbleId', () => {
    it('undefined trimbleId state', () => {
      const result = reducerTrimbleId(undefined, {} as any);
      expect(result).toEqual(initialTrimbleIdState);
    });

    using
      .cases(
        [
          // unknown action
          {} as any,
          initialTrimbleIdState.trimbleId
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({
            selectedProduct: null
          }),
          ''
        ],
        [
          // selectedProduct
          PSActions.selectProduct({ selectedProduct: StateMocks.product }),
          StateMocks.product.id
        ]
      )
      .it('actions', (selectProductAction, expectedTrimbleId) => {
        const result = reducerTrimbleId(
          initialTrimbleIdState,
          selectProductAction
        );
        expect(result.trimbleId).toEqual(expectedTrimbleId);
      });
  });

  describe('Products', () => {
    using
      .cases(
        [
          // unknown action
          {} as any,
          {
            products: initialProductsState.products,
            selectedProduct: initialProductsState.selectedProduct,
            error: initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess with null products
          PSActions.loadProductsSuccess({
            products: null
          }),
          {
            products: null,
            selectedProduct: initialProductsState.selectedProduct,
            error: initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            products: [StateMocks.product]
          }),
          {
            products: [StateMocks.product],
            selectedProduct: initialProductsState.selectedProduct,
            error: initialProductsState.error
          }
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({
            selectedProduct: null
          }),
          {
            products: initialProductsState.products,
            selectedProduct: null,
            error: initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            products: [StateMocks.product]
          }),
          {
            products: [StateMocks.product],
            selectedProduct: initialProductsState.selectedProduct,
            error: initialProductsState.error
          }
        ]
      )
      .it('actions', (productsAction, expectedProducts) => {
        const result = reducerProducts(initialProductsState, productsAction);
        expect(result).toEqual(expectedProducts);
      });
  });

  describe('Filters', () => {
    using
      .cases(
        [
          // unknown action
          {} as any,
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadProductsSuccess with null manufacturer
          PSActions.loadManufacturersSuccess({
            manufacturers: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          }),
          {
            manufacturers: [StateMocks.manufacturer],
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadCategoriesSuccess with null categories
          PSActions.loadCategoriesSuccess({
            categories: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadCategoriesSuccess
          PSActions.loadCategoriesSuccess({
            categories: StateMocks.categories
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: StateMocks.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadDiametersSuccess with null diameters
          PSActions.loadDiametersSuccess({
            diameters: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadDiametersSuccess
          PSActions.loadDiametersSuccess({
            diameters: StateMocks.diameters
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: StateMocks.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadSuggestionsSuccess with null suggestions
          PSActions.loadSuggestionsSuccess({
            suggestions: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // loadSuggestionsSuccess
          PSActions.loadSuggestionsSuccess({
            suggestions: StateMocks.suggestions
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: StateMocks.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeCategory with null newcategory
          PSActions.changeCategory({
            newCategory: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: null,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeCategory
          PSActions.changeCategory({
            newCategory: StateMocks.categories[0]
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: StateMocks.categories[0],
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeManufacturers with null newManufacturers
          PSActions.changeManufacturers({
            newManufacturers: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: null,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeManufacturers
          PSActions.changeManufacturers({
            newManufacturers: StateMocks.selectedManufacturers
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: StateMocks.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeDiameter with null diameter
          PSActions.changeDiameter({
            newDiameter: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: null,
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeDiameter
          PSActions.changeDiameter({
            newDiameter: StateMocks.diameters[0]
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: StateMocks.diameters[0],
            searchedWord: initialFiltersState.searchedWord,
            error: initialFiltersState.error
          }
        ],
        [
          // changeTextSearch with null newSearchedWord
          PSActions.changeTextSearch({
            newSearchedWord: null
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: null,
            error: initialFiltersState.error
          }
        ],
        [
          // changeTextSearch
          PSActions.changeTextSearch({
            newSearchedWord: StateMocks.searchedWord
          }),
          {
            manufacturers: initialFiltersState.manufacturers,
            categories: initialFiltersState.categories,
            diameters: initialFiltersState.diameters,
            suggestions: initialFiltersState.suggestions,
            selectedCategory: initialFiltersState.selectedCategory,
            selectedManufacturers: initialFiltersState.selectedManufacturers,
            selectedDiameter: initialFiltersState.selectedDiameter,
            searchedWord: StateMocks.searchedWord,
            error: initialFiltersState.error
          }
        ]
      )
      .it('actions', (productsAction, expectedProducts) => {
        const result = reducerFilters(initialFiltersState, productsAction);
        expect(result).toEqual(expectedProducts);
      });

    it('getTrimbleId()', () => {
      const result = getTrimbleId(StateMocks.storeState);
      expect(result).toEqual(StateMocks.storeState.TrimbleId.trimbleId);
    });

    it('getCategories()', () => {
      const results = getCategories(StateMocks.storeState);

      expect(results).toEqual(StateMocks.storeState.Filters.categories);
    });

    it('getManufacturers', () => {
      const results = getManufacturers(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.manufacturers);
    });

    it('getFilters', () => {
      const results = getFilters(StateMocks.storeState);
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
      const results = getDiameters(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.diameters);
    });

    it('getSuggestions()', () => {
      const results = getSuggestions(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.suggestions);
    });
    it('getProducts()', () => {
      const results = getProducts(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.products);
    });
    it('getSelectedProduct()', () => {
      const results = getSelectedProduct(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.selectedProduct);
    });
    it('getFiltersError()', () => {
      const results = getFiltersError(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Filters.error);
    });

    it('getProductsError()', () => {
      const results = getProductsError(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.error);
    });
  });
});
