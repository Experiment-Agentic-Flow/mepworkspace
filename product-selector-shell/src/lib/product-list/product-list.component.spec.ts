/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { SharedDevextremeTestDoublesModule } from '@contentselectorworkspacenew/shared/devextreme-test-doubles';

import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { stringEmpty, Product } from '@contentselectorworkspacenew/ps/util';
import CustomStore from 'devextreme/data/custom_store';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { ProductListMocks } from './product-list.mocks';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import {
  TrimbleIdState,
  ErrorState,
  ProductsState,
  FiltersState
} from '../+state/ps-shell.reducer';
import { Store } from '@ngrx/store';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { ProductHelper } from './product-helper';

const mockedState = {
  Error: {
    error: null,
    warning: null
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
    editProduct: null,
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
        provideMockStore({ initialState: mockedState }),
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
  using
    .cases(['pump', true], ['valve', false])
    .it('ngOnInit method', (category: string, isPump: boolean) => {
      spyOnProperty(UserConfig, 'Category').and.returnValue(category);
      spyOn(component as any, 'setManufacturersList').and.callFake(() => {});
      spyOn(component as any, 'setShowLoadingScreen').and.callFake(() => {});

      component.ngOnInit();
      expect(component.isPumpSelector).toBe(isPump);
      expect((component as any).setManufacturersList).toHaveBeenCalledTimes(1);
      expect((component as any).setShowLoadingScreen).toHaveBeenCalledTimes(1);
    });

  using
    .cases(
      [ProductListMocks.manufacturersList, 1],
      [[], 0],
      [undefined, 0],
      [null, 0]
    )
    .it('setManufacturersList', (manufacturersList, getEntitiesCalls) => {
      spyOn(component as any, 'getEntities');

      store.setState({
        ...mockedState,
        Filters: { ...mockedState.Filters, manufacturers: manufacturersList }
      });

      expect(component.manufacturersList).toBe(manufacturersList);
      expect((component as any).getEntities).toHaveBeenCalledTimes(
        getEntitiesCalls
      );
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
    .cases([ProductListMocks.parsedValve], [undefined])
    .it('setEditProduct', editProduct => {
      spyOn(component as any, 'setManufacturersList');

      store.setState({
        ...mockedState,
        Products: {
          ...mockedState.Products,
          editProduct
        }
      });

      expect((component as any).editProduct).toEqual(editProduct);
      expect((component as any).setManufacturersList).toHaveBeenCalledTimes(1);
    });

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
        spyOnProperty(UserConfig, 'TrimbleIdForEdit').and.returnValue(
          userConfigTrimbleId
        );
        (component as any).editProduct = editProduct;

        (component as any).dataGrid = isDataGridNull
          ? null
          : ProductListMocks.dataGrid;

        (component as any).getEntities();

        expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
        expect((component as any).setCustomStore).toHaveBeenCalledTimes(
          callsSetCustomStore
        );
      }
    );

  using
    .cases(
      [{ entitiesResulted: [], isNextPage: false }, undefined, true, 1],
      [
        { entitiesResulted: [], isNextPage: false },
        ProductListMocks.parsedProduct,
        false,
        1
      ],
      [
        { entitiesResulted: [], isNextPage: false },
        ProductListMocks.parsedProduct,
        true,
        1
      ],
      [
        {
          entitiesResulted: [ProductListMocks.componentResults],
          isNextPage: false
        },
        ProductListMocks.parsedProduct,
        true,
        1
      ],
      [
        {
          entitiesResulted: [ProductListMocks.componentResults],
          isNextPage: false
        },
        ProductListMocks.parsedProduct,
        false,
        1
      ]
    )
    .it(
      'setCustomStore',
      async (
        parsedProducts,
        editProduct: Product,
        firstTimeEdit: boolean,
        callsGetParsedProducts
      ) => {
        const dataService = (component as any).dataService;
        const validationLoadData = { firstTimeEdit, isNextPage: true };

        spyOn(component as any, 'getParsedProducts').and.returnValue(
          parsedProducts
        );
        spyOn((component as any).productsStore, 'dispatch').and.callFake(
          () => {}
        );
        (component as any).setCustomStore(
          dataService,
          ['VALVE'],
          ['Belimo, Danfoss'],
          20,
          '',
          [{ productLineList: [] }],
          editProduct,
          validationLoadData,
          (component as any).getParsedProducts,
          1,
          1
        );

        const result = await component.customStore.load();

        expect((component as any).getParsedProducts).toHaveBeenCalledTimes(
          callsGetParsedProducts
        );
        expect((component as any).productsStore.dispatch).toHaveBeenCalledWith(
          fromPSShellAction.loadProductsSuccess({
            lastLoadedProducts: result
          })
        );
      }
    );

  it('selectItem when rowElement equals selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    component.selectedRowItem = { classList: list };
    const event = {
      rowElement: component.selectedRowItem
    };
    spyOn((component as any).productsStore, 'dispatch');

    component.selectItem(event);

    expect((component as any).productsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem).toBeUndefined();
  });

  it('selectItem when rowElement not equal with selectedRowItem', () => {
    const list = document.getElementById('gridContainer').classList;
    const id = 'testId';

    component.selectedRowItem = { classList: list };
    list.add('dx-row');
    const event = {
      rowElement: { classList: list },
      component: { getRowIndexByKey: parameter => 1 },
      data: { id }
    };
    spyOn(event.component, 'getRowIndexByKey').and.callThrough();
    spyOn(component as any, 'dispatchSelectedElement').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'remove').and.callFake(() => {});
    spyOn(component.selectedRowItem.classList, 'add').and.callFake(() => {});

    component.selectItem(event);

    expect(event.component.getRowIndexByKey).toHaveBeenCalledWith(id);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledTimes(1);
    expect((component as any).dispatchSelectedElement).toHaveBeenCalledWith({
      ...event.data,
      index: 2
    });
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
  using
    .cases(
      [undefined, true, true, true, false, 1, 0, 0],
      [ProductListMocks.parsedProduct, false, true, true, 3, 1, 0, 0],
      [ProductListMocks.parsedProduct, true, false, true, 3, 1, 0, 0],
      [ProductListMocks.parsedProduct, true, true, false, 3, 1, 0, 0],
      [ProductListMocks.parsedProduct, true, true, true, 3, -1, 0, 0],
      [ProductListMocks.parsedProduct, true, true, true, 3, 1, 1, 0],
      [ProductListMocks.parsedProduct, true, true, true, 4, 11, 1, 1],
      [ProductListMocks.parsedProduct, true, true, true, 4, 16, 1, 1],
      [ProductListMocks.parsedProduct, true, true, true, 4, 17, 1, 1]
    )
    .fit(
      'preselect element in Edit mode',
      (
        editProduct: Product,
        firstTimeToEdit: boolean,
        eventExist: boolean,
        componentExist: boolean,
        middleIndex: number,
        rowIndex: number,
        callDispatch: number,
        callScroll: number
      ) => {
        (component as any).editProduct = editProduct;
        (component as any).validationLoadData.firstTimeEdit = firstTimeToEdit;
        (component as any).middleAditionalIndex = middleIndex;
        const event = ProductListMocks.getEvent(
          eventExist,
          componentExist,
          rowIndex
        );

        spyOn(component as any, 'dispatchSelectedElement');

        spyOn(component as any, 'scrollToCorrectPosition').and.callThrough();

        component.preselectElementInEditMode(event);

        expect(
          (component as any).dispatchSelectedElement
        ).toHaveBeenCalledTimes(callDispatch);
        expect(
          (component as any).scrollToCorrectPosition
        ).toHaveBeenCalledTimes(callScroll);
        if (callDispatch) {
          const items = event.component.getDataSource().items();
          const item = items[rowIndex];
          let editProductIndex = event.component.getRowIndexByKey(rowIndex);
          expect(
            (component as any).dispatchSelectedElement
          ).toHaveBeenCalledWith({ ...item, index: ++editProductIndex });
        }
      }
    );

  using
    .cases(
      [ProductListMocks.componentWithDataNode, 1, 1],
      [{ data: [], pageToken: false }, 0, 0]
    )
    .it(
      'get parsed products',
      async (
        resultedEntities: any,
        callParseEntities: number,
        length: number
      ) => {
        spyOn(
          (component as any).dataService,
          'getProductListWithPagination'
        ).and.returnValue(of(resultedEntities));

        spyOn(ProductHelper, 'parseEntities').and.callThrough();

        const parsedResult = await (component as any).getParsedProducts(
          (component as any).dataService,
          ['VALVE'],
          ['Danfoss'],
          '23',
          'test',
          ['Danfoss', 'test'],
          true
        );
        expect(parsedResult.entitiesResulted.length).toBe(length);

        expect(
          (component as any).dataService.getProductListWithPagination
        ).toHaveBeenCalledTimes(1);
        expect(ProductHelper.parseEntities).toHaveBeenCalledTimes(
          callParseEntities
        );
      }
    );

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
