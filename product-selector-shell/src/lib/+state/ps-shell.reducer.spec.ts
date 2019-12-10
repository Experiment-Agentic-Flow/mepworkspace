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
        const result = PsShellReducer.reducerTrimbleId(
          PsShellReducer.initialTrimbleIdState,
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
            lastLoadedProducts:
              PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct:
              PsShellReducer.initialProductsState.selectedProduct,
            error: PsShellReducer.initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess with null products
          PSActions.loadProductsSuccess({
            lastLoadedProducts: null
          }),
          {
            lastLoadedProducts: null,
            selectedProduct:
              PsShellReducer.initialProductsState.selectedProduct,
            error: PsShellReducer.initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            lastLoadedProducts: [StateMocks.product]
          }),
          {
            lastLoadedProducts: [StateMocks.product],
            selectedProduct:
              PsShellReducer.initialProductsState.selectedProduct,
            error: PsShellReducer.initialProductsState.error
          }
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({
            selectedProduct: null
          }),
          {
            lastLoadedProducts:
              PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: null,
            error: PsShellReducer.initialProductsState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            lastLoadedProducts: [StateMocks.product]
          }),
          {
            lastLoadedProducts: [StateMocks.product],
            selectedProduct:
              PsShellReducer.initialProductsState.selectedProduct,
            error: PsShellReducer.initialProductsState.error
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
        PSActions.displayError({
          newError: StateMocks.errorValue
        }),
        {
          error: StateMocks.errorValue
        }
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
    using
      .cases(
        [
          // unknown action
          {} as any,
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadProductsSuccess with null manufacturer
          PSActions.loadManufacturersSuccess({
            manufacturers: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          }),
          {
            manufacturers: [StateMocks.manufacturer],
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadCategoriesSuccess with null categories
          PSActions.loadCategoriesSuccess({
            categories: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadCategoriesSuccess
          PSActions.loadCategoriesSuccess({
            categories: StateMocks.categories
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: StateMocks.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadDiametersSuccess with null diameters
          PSActions.loadDiametersSuccess({
            diameters: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadDiametersSuccess
          PSActions.loadDiametersSuccess({
            diameters: StateMocks.diameters
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: StateMocks.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadSuggestionsSuccess with null suggestions
          PSActions.loadSuggestionsSuccess({
            suggestions: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // loadSuggestionsSuccess
          PSActions.loadSuggestionsSuccess({
            suggestions: StateMocks.suggestions
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: StateMocks.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeCategory with null newcategory
          PSActions.changeCategory({
            newCategory: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: null,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeCategory
          PSActions.changeCategory({
            newCategory: StateMocks.categories[0]
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: StateMocks.categories[0],
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeManufacturers with null newManufacturers
          PSActions.changeManufacturers({
            newManufacturers: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: null,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeManufacturers
          PSActions.changeManufacturers({
            newManufacturers: StateMocks.selectedManufacturers
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: StateMocks.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeDiameter with null diameter
          PSActions.changeDiameter({
            newDiameter: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: null,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeDiameter
          PSActions.changeDiameter({
            newDiameter: StateMocks.diameters[0].sortingValue
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: StateMocks.diameters[0].sortingValue,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeTextSearch with null newSearchedWord
          PSActions.changeTextSearch({
            newSearchedWord: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: null,
            error: PsShellReducer.initialFiltersState.error
          }
        ],
        [
          // changeTextSearch
          PSActions.changeTextSearch({
            newSearchedWord: StateMocks.searchedWord
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory:
              PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers:
              PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter:
              PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: StateMocks.searchedWord,
            error: PsShellReducer.initialFiltersState.error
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
