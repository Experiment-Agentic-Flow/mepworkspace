/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import * as PsShellReducer from './productselector-shell.reducer';
import * as PSActions from './productselector-shell.actions';
import { using } from 'jasmine-test-cases';
import { StateMocks } from './state.mocks';
import { stringEmpty } from '@hcworkspace/teklamep/productselector/util';
import { TestBed } from '@angular/core/testing';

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
          stringEmpty
        ],
        [
          // selectedProduct
          PSActions.selectProduct({ selectedProduct: StateMocks.product }),
          StateMocks.product.id
        ]
      )
      .it('actions', (selectProductAction, expectedTrimbleId) => {
        const result = PsShellReducer.reducerTrimbleId(PsShellReducer.initialTrimbleIdState, selectProductAction);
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
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // loadProductsSuccess with null products
          PSActions.loadProductsSuccess({
            lastLoadedProducts: null
          }),
          {
            lastLoadedProducts: null,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // loadProductsSuccess
          PSActions.loadProductsSuccess({
            lastLoadedProducts: [StateMocks.product]
          }),
          {
            lastLoadedProducts: [StateMocks.product],
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // loadProductSuccess
          PSActions.loadProductSuccess({
            product: StateMocks.product
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: StateMocks.product,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // loadProductSuccess with null product
          PSActions.loadProductSuccess({
            product: null
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: null,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // null selectedProduct
          PSActions.loadProductFail({
            errorObject: null,
            errorType: null
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: null,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // loadProductSuccess with undefined product
          PSActions.loadProductSuccess({
            product: undefined
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: undefined,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // null selectedProduct
          PSActions.selectProduct({
            selectedProduct: null
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: null,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: PsShellReducer.initialProductsState.showProductListLoadingScreen
          }
        ],
        [
          // hide ProductList loading screen
          PSActions.showHideProductListLoadingScreen({
            showProductListLoadingScreen: false
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: false
          }
        ],
        [
          // show ProductList loading screen
          PSActions.showHideProductListLoadingScreen({
            showProductListLoadingScreen: true
          }),
          {
            lastLoadedProducts: PsShellReducer.initialProductsState.lastLoadedProducts,
            selectedProduct: PsShellReducer.initialProductsState.selectedProduct,
            editProduct: PsShellReducer.initialProductsState.editProduct,
            showProductListLoadingScreen: true
          }
        ]
      )
      .it('actions', (productsAction, expectedProductsState) => {
        const result = PsShellReducer.reducerProducts(PsShellReducer.initialProductsState, productsAction);
        expect(result).toEqual(expectedProductsState);
      });
  });

  describe('Error', () => {
    using
      .cases(
        [
          PSActions.displayError({
            newError: StateMocks.errorValue
          }),
          {
            error: StateMocks.errorValue,
            warning: PsShellReducer.initialErrorState.warning
          }
        ],
        [
          PSActions.displayWarning({
            newWarning: StateMocks.warningValue
          }),
          {
            error: PsShellReducer.initialErrorState.error,
            warning: StateMocks.warningValue
          }
        ]
      )
      .it('actions', (errorsAction, expectedErrors) => {
        const result = PsShellReducer.reducerErrors(PsShellReducer.initialErrorState, errorsAction);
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: null,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: StateMocks.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: null,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // changeDiameter
          PSActions.changeDiameter({
            newDiameter: StateMocks.diameters[0].value
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: StateMocks.diameters[0].value,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: null,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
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
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: StateMocks.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // hideCategoriesLoading
          PSActions.showHideCategoriesLoadingScreen({
            showCategoriesLoadingScreen: false
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // showCategoriesLoading
          PSActions.showHideCategoriesLoadingScreen({
            showCategoriesLoadingScreen: true
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: true,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // hideManufacturersLoading
          PSActions.showHideManufacturersLoadingScreen({
            showManufacturersLoadingScreen: false
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // showManufacturersLoading
          PSActions.showHideManufacturersLoadingScreen({
            showManufacturersLoadingScreen: true
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: true,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // hideDiametersLoading
          PSActions.showHideDiametersLoadingScreen({
            showDiametersLoadingScreen: false
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // showDiametersLoading
          PSActions.showHideDiametersLoadingScreen({
            showDiametersLoadingScreen: true
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: true,
            areFiltersDisabled: false
          }
        ],
        [
          // setDisablePropertyOnDiametersSuccess
          PSActions.setDisablePropertyOnDiametersSuccess({
            diameters: StateMocks.diameters
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: StateMocks.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // setDisablePropertyOnDiametersSuccess with null diameters
          PSActions.setDisablePropertyOnDiametersSuccess({
            diameters: null
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: [],
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // setDisablePropertyOnManufacturersSuccess
          PSActions.setDisablePropertyOnManufacturersSuccess({
            manufacturers: [StateMocks.manufacturer]
          }),
          {
            manufacturers: [StateMocks.manufacturer],
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // setDisablePropertyOnManufacturersSuccess with null manufacturers
          PSActions.setDisablePropertyOnManufacturersSuccess({
            manufacturers: null
          }),
          {
            manufacturers: [],
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ],
        [
          // Disable filters
          PSActions.changeFiltersDisabledStatus({
            newValue: true
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: true
          }
        ],
        [
          // Enable filters
          PSActions.changeFiltersDisabledStatus({
            newValue: false
          }),
          {
            manufacturers: PsShellReducer.initialFiltersState.manufacturers,
            categories: PsShellReducer.initialFiltersState.categories,
            diameters: PsShellReducer.initialFiltersState.diameters,
            suggestions: PsShellReducer.initialFiltersState.suggestions,
            selectedCategory: PsShellReducer.initialFiltersState.selectedCategory,
            selectedManufacturers: PsShellReducer.initialFiltersState.selectedManufacturers,
            selectedDiameter: PsShellReducer.initialFiltersState.selectedDiameter,
            searchedWord: PsShellReducer.initialFiltersState.searchedWord,
            showCategoriesLoadingScreen: false,
            showManufacturersLoadingScreen: false,
            showDiametersLoadingScreen: false,
            areFiltersDisabled: false
          }
        ]
      )
      .it('actions', (productsAction, expectedProducts) => {
        const result = PsShellReducer.reducerFilters(PsShellReducer.initialFiltersState, productsAction);
        expect(result).toEqual(expectedProducts);
      });

    it('reset filter action', () => {
      const stateWithSettedFilters = {
        ...PsShellReducer.initialFiltersState,
        selectedCategory: 'testCategory',
        selectedDiameter: 'testDiam',
        selectedManufacturers: ['testManufacturer1', 'testManufacturer2'],
        searchedWord: 'test'
      };

      const expectedResult = {
        ...PsShellReducer.initialFiltersState,
        selectedCategory: null,
        selectedDiameter: null,
        selectedManufacturers: [],
        searchedWord: null
      };

      const result = PsShellReducer.reducerFilters(stateWithSettedFilters, PSActions.resetFilters());

      expect(result).toEqual(expectedResult);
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
      expect(results.selectedCategory).toEqual(StateMocks.storeState.Filters.selectedCategory);
      expect(results.selectedDiameter).toEqual(StateMocks.storeState.Filters.selectedDiameter);
      expect(results.selectedManufacturers).toEqual(StateMocks.storeState.Filters.selectedManufacturers);
      expect(results.searchedWord).toEqual(StateMocks.storeState.Filters.searchedWord);
      expect(results.categories).toEqual(StateMocks.storeState.Filters.categories);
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
      expect(results).toEqual(StateMocks.storeState.Products.lastLoadedProducts);
    });
    it('getSelectedProduct()', () => {
      const results = PsShellReducer.getSelectedProduct(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.selectedProduct);
    });
    it('getEditProduct()', () => {
      const results = PsShellReducer.getEditProduct(StateMocks.storeState);
      expect(results).toEqual(StateMocks.storeState.Products.editProduct);
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });
});
