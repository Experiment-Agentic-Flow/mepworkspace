/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { DxDataGridModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import {
  valvesCategories,
  pumpCategory
} from '@contentselectorworkspacenew/ps/util';
import CustomStore from 'devextreme/data/custom_store';
import { ProductListMocks } from './product-list.mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { PropertyPipe } from '../product-details/product-property.pipe';
import * as actions from '../+state/ps-shell.actions';
import { cold, hot } from 'jasmine-marbles';
import { HttpErrorResponse } from '@angular/common/http';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';

const initialState = {
  Filters: {
    categories: [],
    manufacturers: [],
    diameters: [],

    selectedCategory: undefined,
    selectedManufacturers: [],
    selectedDiameter: undefined
  },
  Products: {
    products: [],
    selectedProduct: null
  },
  Error: {
    error: null
  }
};

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProductListComponent, PropertyPipe],
      imports: [
        DxDataGridModule,
        HttpClientTestingModule,
        TranslocoTestingModule,
        SharedLoadingScreenModule
      ],
      providers: [
        {
          provide: 'msdsApiUrl',
          useValue: ''
        },
        provideMockStore({ initialState })
      ]
    }).compileComponents();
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
    .cases(
      [
        valvesCategories[0],

        of(ProductListMocks.manufacturersList),
        of(false),
        2,
        1
      ],
      [pumpCategory, of(ProductListMocks.manufacturersList), of(false), 2, 1],
      [valvesCategories[0], of([]), of(false), 2, 0]
    )
    .it(
      'ngOnInit method',
      (
        category,
        manufacturersList,
        loadProductsLoading,
        numberOfCallsForPipe,
        numberOfCallsForGetEntities
      ) => {
        UserConfig.category = category;
        spyOn((component as any).filtersStore, 'pipe').and.returnValues(
          manufacturersList,
          loadProductsLoading
        );
        spyOn(component as any, 'getEntities');
        component.ngOnInit();

        expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(
          numberOfCallsForPipe
        );
        expect((component as any).getEntities).toHaveBeenCalledTimes(
          numberOfCallsForGetEntities
        );
      }
    );

  using
    .cases(
      [ProductListMocks.filterStoreMockWithSelectedCategory, true],
      [ProductListMocks.filterStoreMockWithNullSelectedCategory, false]
    )
    .it('getEntities with selectedCategory', (store, isDataGridNull) => {
      spyOn(component as any, 'setCustomStore').and.returnValues(
        new CustomStore()
      );
      spyOn((component as any).filtersStore, 'pipe').and.returnValues(
        of(store)
      );

      component.dataGrid = isDataGridNull ? null : component.dataGrid;

      (component as any).getEntities();

      expect((component as any).filtersStore.pipe).toHaveBeenCalledTimes(1);
      expect((component as any).setCustomStore).toHaveBeenCalledTimes(1);
    });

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
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => { });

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
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => { });
    spyOn(component.selectedRowItem.classList, 'remove').and.callFake(() => { });
    spyOn(component.selectedRowItem.classList, 'add').and.callFake(() => { });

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
    spyOn((component as any).productsStore, 'dispatch').and.callFake(() => { });

    component.selectItem(event);

    expect((component as any).productsStore.dispatch).toHaveBeenCalledTimes(1);
    expect(component.selectedRowItem.classList).toEqual(
      event.rowElement.classList
    );
  });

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
