/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';

import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { stringEmpty } from '@contentselectorworkspacenew/ps/util';
import CustomStore from 'devextreme/data/custom_store';
import { ProductListMocks } from './product-list.mocks';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import {
  TrimbleIdState,
  ErrorState,
  ProductsState,
  FiltersState
} from '../+state/ps-shell.reducer';
import { Store } from '@ngrx/store';
import { StateMocks } from '../+state/state.mocks';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';

const mockedState = {
  Error: {
    error: null
  },
  Filters: {
    categories: [],
    manufacturers: [],
    diameters: [],
    suggestions: [],

    selectedCategory: undefined,
    selectedManufacturers: [],
    selectedDiameter: undefined,
    searchedWord: undefined,

    showCategoriesLoadingScreen: false,
    showManufacturersLoadingScreen: false,
    showDiametersLoadingScreen: false,
    error: undefined
  },
  Products: {
    lastLoadedProducts: [],
    showProductListLoadingScreen: false,
    selectedProduct: null,
    editProductQueryResult: null,
    error: undefined,
    editTrimbleId: stringEmpty
  },
  TrimbleId: {
    trimbleId: stringEmpty
  }
};

describe('ProductListComponent', () => {
  let store: MockStore<{
    Error: ErrorState;
    Products: ProductsState;
    Filters: FiltersState;
    TrimbleId: TrimbleIdState;
  }>;

  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductListComponent],
      imports: [
        SharedDevextremeTestDoublesModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        SharedLoadingScreenModule
      ],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        provideMockStore({ initialState: mockedState })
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
    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit method', () => {
    spyOn(component as any, 'setManufacturersList').and.callFake(() => {});
    spyOn(component as any, 'setShowLoadingScreen').and.callFake(() => {});

    component.ngOnInit();

    expect((component as any).setManufacturersList).toHaveBeenCalledTimes(1);
    expect((component as any).setShowLoadingScreen).toHaveBeenCalledTimes(1);
  });

  using
    .cases([of(ProductListMocks.manufacturersList)], [of([])])
    .it('setManufacturersList', manufacturersList => {
      spyOn(component as any, 'setEditProduct');

      store.setState({
        ...mockedState,
        Filters: { ...mockedState.Filters, manufacturers: manufacturersList }
      });
      // when manufacturer list is changed in state, the subscribe from setManufacturerList will be triggerd

      expect(component.manufacturersList).toBe(manufacturersList);
      expect((component as any).setEditProduct).toHaveBeenCalledTimes(1);
    });

  using.cases([true], [false]).it('setShowLoadingScreen', showLoadingScreen => {
    store.setState({
      ...mockedState,
      Products: {
        ...mockedState.Products,
        showProductListLoadingScreen: showLoadingScreen
      }
    });
    // when show loading screen boolean is changed in state, the subscribe from setShowLoadingScreen will be triggerd
    expect(component.showLoadingScreen).toBe(showLoadingScreen);
  });

  using
    .cases(
      [
        StateMocks.productQueryResult,
        ProductListMocks.parsedValve,
        ProductListMocks.manufacturersList,
        1
      ],
      [null, null, undefined, 0],
      [undefined, null, ProductListMocks.manufacturersList, 1]
    )
    .it(
      'setEditProduct',
      (productQueryResult, editProduct, manufacturersList, callGetEntities) => {
        spyOn(component as any, 'getEntities');

        store.setState({
          ...mockedState,
          Products: {
            ...mockedState.Products,
            editProductQueryResult: productQueryResult
          }
        });
        component.manufacturersList = manufacturersList;
        // TODO: view if is necessarry call this function
        component.setEditProduct();
        expect(component.editProduct).toEqual(editProduct);
        expect((component as any).getEntities).toHaveBeenCalledTimes(
          callGetEntities
        );
      }
    );

  using
    .cases(
      [
        ProductListMocks.filterStoreMockWithSelectedCategory,
        true,
        undefined,
        undefined,
        1
      ],
      [
        ProductListMocks.filterStoreMockWithNullSelectedCategory,
        false,
        undefined,
        undefined,
        1
      ],
      [
        ProductListMocks.filterStoreMockWithNullSelectedCategory,
        true,
        'trimbleId',
        ProductListMocks.parsedProduct,
        1
      ],
      [
        ProductListMocks.filterStoreMockWithNullSelectedDiameter,
        true,
        'trimbleId',
        ProductListMocks.parsedProduct,
        0
      ]
    )
    .it(
      'getEntities with selectedCategory',
      (
        filterStore,
        isDataGridNull,
        userConfigTrimbleId,
        editProduct,
        callsSetCustomStore
      ) => {
        spyOn(component as any, 'setCustomStore').and.returnValues(
          new CustomStore()
        );
        spyOn((component as any).filtersStore, 'pipe').and.returnValues(
          of(filterStore)
        );
        UserConfig.trimbleIdEditMode = userConfigTrimbleId;
        component.editProduct = editProduct;

        component.dataGrid = isDataGridNull ? null : component.dataGrid;

        (component as any).getEntities();

        expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
        expect((component as any).setCustomStore).toHaveBeenCalledTimes(
          callsSetCustomStore
        );
      }
    );

  using
    .cases(ProductListMocks.componentWithDataNode, { data: [] })
    .it('setCustomStore', productLists => {
      const dataService = (component as any).dataService;
      spyOn(dataService, 'getProductListWithPagination').and.returnValue(
        of(productLists)
      );

      (component as any).setCustomStore(
        dataService,
        ['VALVE'],
        ['Belimo, Danfoss'],
        20,
        '',
        [{ productLineList: [] }]
      );
      component.customStore.load();

      expect(dataService.getProductListWithPagination).toHaveBeenCalledTimes(1);
    });

  it('selectItem when rowElement equals selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    component.selectedRowItem = { classList: list };
    const event = {
      rowElement: component.selectedRowItem
    };
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).productsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem).toBeUndefined();
  });

  it('selectItem when rowElement not equal with selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;

    component.selectedRowItem = { classList: list };
    list.add('dx-row');
    const event = {
      rowElement: { classList: list }
    };
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'remove').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'add').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).productsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.remove).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList.add).toHaveBeenCalledTimes(1);
  });

  it('selectItem with selectedRowItem null', () => {
    component.selectedRowItem = null;
    const list = document.getElementById('gridContainer').classList;
    const event = {
      rowElement: {
        classList: list
      }
    };
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => {});

    component.selectItem(event);

    expect((component as any).productsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList).toEqual(
      event.rowElement.classList
    );
  });

  // TO_DO check if this test is still needed
  // Unable to test results
  // using
  //   .cases(
  //     [new HttpErrorResponse({ error: 'Error', status: 500 })],
  //     [{ message: 'message', stack: 'stack' }]
  //   )
  //   .it('setCustomeStore - throw error', error => {
  //     const dataService = (component as any).dataService;
  //     spyOn(dataService, 'getProductListWithPagination').and.returnValue(
  //       cold('#', {}, error)
  //     );
  //     spyOn((component as any).productsStore, 'dispatch').and.callFake(
  //       () => {}
  //     );

  //     (component as any).setCustomStore(
  //       dataService,
  //       ['VALVE'],
  //       ['Belimo, Danfoss'],
  //       20,
  //       '',
  //       [{ productLineList: [] }]
  //     );

  //     component.customStore.load();

  //     // was trying to expect that displayError action is dispatched; dispatch method is called before expect
  //   });
});
